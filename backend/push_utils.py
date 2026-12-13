import base64
import json
import os
import time
from urllib.parse import urlparse

import requests
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.hkdf import HKDF


def _b64u_encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def _b64u_decode(data: str) -> bytes:
    pad = "=" * ((4 - len(data) % 4) % 4)
    return base64.urlsafe_b64decode(data + pad)


def _generate_vapid_keypair() -> tuple[str, str]:
    private_key = ec.generate_private_key(ec.SECP256R1())
    pub_bytes = private_key.public_key().public_bytes(
        encoding=serialization.Encoding.X962,
        format=serialization.PublicFormat.UncompressedPoint,
    )
    priv_pem = private_key.private_bytes(
        encoding=serialization.Encoding.PEM,
        format=serialization.PrivateFormat.PKCS8,
        encryption_algorithm=serialization.NoEncryption(),
    ).decode("utf-8")
    return _b64u_encode(pub_bytes), priv_pem


def get_or_create_vapid_keys(conn) -> tuple[str, str]:
    env_pub = (os.getenv("VAPID_PUBLIC_KEY") or "").strip()
    env_priv = (os.getenv("VAPID_PRIVATE_KEY") or "").strip()
    if env_pub and env_priv:
        return env_pub, env_priv

    row = conn.execute("SELECT public_key, private_pem FROM vapid_keys WHERE id = 'default'").fetchone()
    if row and row["public_key"] and row["private_pem"]:
        return row["public_key"], row["private_pem"]

    pub_b64, priv_pem = _generate_vapid_keypair()
    conn.execute(
        """
        INSERT INTO vapid_keys (id, public_key, private_pem, created_at)
        VALUES ('default', ?, ?, datetime('now'))
        ON CONFLICT(id) DO UPDATE SET public_key = excluded.public_key, private_pem = excluded.private_pem
        """,
        (pub_b64, priv_pem),
    )
    conn.commit()
    return pub_b64, priv_pem


def _build_vapid_jwt(endpoint: str, subject: str, private_pem: str) -> str:
    parsed = urlparse(endpoint)
    aud = f"{parsed.scheme}://{parsed.netloc}"
    header = _b64u_encode(json.dumps({"typ": "JWT", "alg": "ES256"}, separators=(",", ":")).encode("utf-8"))
    claims = _b64u_encode(
        json.dumps(
            {
                "aud": aud,
                "exp": int(time.time()) + 12 * 3600,
                "sub": subject,
            },
            separators=(",", ":"),
        ).encode("utf-8")
    )
    signing_input = f"{header}.{claims}".encode("ascii")

    priv_key = serialization.load_pem_private_key(private_pem.encode("utf-8"), password=None)
    der_sig = priv_key.sign(signing_input, ec.ECDSA(hashes.SHA256()))

    # Convert ASN.1 DER (r, s) signature to raw 64-byte IEEE P1363 format
    from cryptography.hazmat.primitives.asymmetric.utils import decode_dss_signature

    r, s = decode_dss_signature(der_sig)
    raw_sig = r.to_bytes(32, "big") + s.to_bytes(32, "big")
    return f"{header}.{claims}.{_b64u_encode(raw_sig)}"


def _encrypt_aes128gcm(plaintext: bytes, user_pub_b64: str, user_auth_b64: str) -> bytes:
    """RFC 8291 Web Push payload encryption (aes128gcm)."""
    ua_pub_bytes = _b64u_decode(user_pub_b64)
    ua_auth = _b64u_decode(user_auth_b64)
    ua_pub = ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(), ua_pub_bytes)

    as_priv = ec.generate_private_key(ec.SECP256R1())
    as_pub_bytes = as_priv.public_key().public_bytes(
        encoding=serialization.Encoding.X962,
        format=serialization.PublicFormat.UncompressedPoint,
    )
    shared_secret = as_priv.exchange(ec.ECDH(), ua_pub)
    salt = os.urandom(16)

    # IKM = HKDF-SHA256(salt=auth_secret, ikm=ecdh_secret, info="WebPush: info\x00" + ua_pub + as_pub, len=32)
    key_info = b"WebPush: info\x00" + ua_pub_bytes + as_pub_bytes
    ikm = HKDF(algorithm=hashes.SHA256(), length=32, salt=ua_auth, info=key_info).derive(shared_secret)

    # CEK and Nonce
    cek = HKDF(
        algorithm=hashes.SHA256(),
        length=16,
        salt=salt,
        info=b"Content-Encoding: aes128gcm\x00",
    ).derive(ikm)
    nonce = HKDF(
        algorithm=hashes.SHA256(),
        length=12,
        salt=salt,
        info=b"Content-Encoding: nonce\x00",
    ).derive(ikm)

    padded = plaintext + b"\x02"
    ciphertext = AESGCM(cek).encrypt(nonce, padded, None)

    rs = (4096).to_bytes(4, "big")
    keyid_len = bytes([len(as_pub_bytes)])
    return salt + rs + keyid_len + as_pub_bytes + ciphertext


def send_web_push(
    endpoint: str,
    p256dh_b64: str,
    auth_b64: str,
    payload: dict,
    vapid_public_b64: str,
    vapid_private_pem: str,
    subject: str = "mailto:admin@managudi.org",
) -> tuple[bool, int]:
    try:
        body_bytes = _encrypt_aes128gcm(
            json.dumps(payload, ensure_ascii=False).encode("utf-8"),
            p256dh_b64,
            auth_b64,
        )
        jwt_token = _build_vapid_jwt(endpoint, subject, vapid_private_pem)
        headers = {
            "TTL": "86400",
            "Urgency": "high",
            "Content-Encoding": "aes128gcm",
            "Content-Type": "application/octet-stream",
            "Authorization": f"vapid t={jwt_token}, k={vapid_public_b64}",
        }
        resp = requests.post(endpoint, data=body_bytes, headers=headers, timeout=10)
        return (200 <= resp.status_code < 300), resp.status_code
    except Exception:
        return False, 0
