// A stand-in for Apple's signing: a root, an intermediate and a leaf
// certificate carrying Apple's marker extensions, and JWS signing with the
// leaf, the way the App Store signs transactions and notifications.
// The server trusts it only when its APPLE_ROOT_CERTS_DIR points at `dir`.

import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { createPrivateKey, sign as cryptoSign } from 'crypto';

export function makeFakeApple(dir: string) {
  fs.mkdirSync(dir, { recursive: true });
  const ssl = (...args: string[]) => execFileSync('openssl', args, { cwd: dir, stdio: 'pipe' });
  if (!fs.existsSync(path.join(dir, 'leaf.pem'))) {
    fs.writeFileSync(path.join(dir, 'ext.cnf'), [
      '[root]', 'basicConstraints=critical,CA:TRUE', 'keyUsage=critical,keyCertSign,cRLSign',
      '[inter]', 'basicConstraints=critical,CA:TRUE', 'keyUsage=critical,keyCertSign,cRLSign', '1.2.840.113635.100.6.2.1=ASN1:NULL',
      '[leaf]', 'basicConstraints=critical,CA:FALSE', 'keyUsage=critical,digitalSignature', '1.2.840.113635.100.6.11.1=ASN1:NULL',
      '',
    ].join('\n'));
    for (const n of ['root', 'inter', 'leaf']) ssl('ecparam', '-name', 'prime256v1', '-genkey', '-noout', '-out', `${n}.key`);
    ssl('req', '-new', '-x509', '-key', 'root.key', '-subj', '/CN=Fake Apple Root', '-days', '30', '-out', 'root.pem', '-extensions', 'root', '-config', 'ext.cnf');
    ssl('req', '-new', '-key', 'inter.key', '-subj', '/CN=Fake Apple Intermediate', '-out', 'inter.csr');
    ssl('x509', '-req', '-in', 'inter.csr', '-CA', 'root.pem', '-CAkey', 'root.key', '-CAcreateserial', '-days', '30', '-out', 'inter.pem', '-extfile', 'ext.cnf', '-extensions', 'inter');
    ssl('req', '-new', '-key', 'leaf.key', '-subj', '/CN=Fake App Store Signing', '-out', 'leaf.csr');
    ssl('x509', '-req', '-in', 'leaf.csr', '-CA', 'inter.pem', '-CAkey', 'inter.key', '-CAcreateserial', '-days', '30', '-out', 'leaf.pem', '-extfile', 'ext.cnf', '-extensions', 'leaf');
    ssl('x509', '-in', 'root.pem', '-outform', 'DER', '-out', 'root.cer');
  }
  const der = (n: string) => ssl('x509', '-in', `${n}.pem`, '-outform', 'DER').toString('base64');
  const x5c = [der('leaf'), der('inter'), der('root')];
  const key = createPrivateKey(fs.readFileSync(path.join(dir, 'leaf.key')));

  const b64 = (o: unknown) => Buffer.from(JSON.stringify(o)).toString('base64url');
  function jws(payload: Record<string, unknown>) {
    const head = b64({ alg: 'ES256', x5c });
    const body = b64(payload);
    const sig = cryptoSign('sha256', Buffer.from(`${head}.${body}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url');
    return `${head}.${body}.${sig}`;
  }

  function transaction(t: { transactionId: string; productId: string; environment?: 'Sandbox' | 'Production'; bundleId?: string; revoked?: boolean }) {
    const now = Date.now();
    return jws({
      transactionId: t.transactionId,
      originalTransactionId: t.transactionId,
      bundleId: t.bundleId ?? 'com.banorinc.elsewise',
      productId: t.productId,
      purchaseDate: now - 1000,
      originalPurchaseDate: now - 1000,
      quantity: 1,
      type: 'Consumable',
      inAppOwnershipType: 'PURCHASED',
      signedDate: now,
      environment: t.environment ?? 'Sandbox',
      transactionReason: 'PURCHASE',
      storefront: 'NGA',
      storefrontId: '143561',
      price: 4990,
      currency: 'USD',
      ...(t.revoked ? { revocationDate: now, revocationReason: 0 } : {}),
    });
  }

  function notification(n: { type: string; signedTransactionInfo?: string; environment?: 'Sandbox' | 'Production' }) {
    return jws({
      notificationType: n.type,
      notificationUUID: `${Math.random()}`,
      version: '2.0',
      signedDate: Date.now(),
      data: {
        appAppleId: 6852210349,
        bundleId: 'com.banorinc.elsewise',
        environment: n.environment ?? 'Sandbox',
        ...(n.signedTransactionInfo ? { signedTransactionInfo: n.signedTransactionInfo } : {}),
      },
    });
  }

  return { rootCertsDir: dir, transaction, notification, jws };
}
