`AppleRootCA-G3.cer` is Apple's public root certificate, from
https://www.apple.com/certificateauthority/ (SHA-256 fingerprint
`63:34:3A:BF:B8:9A:6A:03:EB:B5:7E:9B:3F:5F:A7:BE:7C:4F:5C:75:6F:30:17:B3:A8:C4:88:C3:65:3E:91:79`).
The server uses it to check that iPhone purchases and App Store
notifications were really signed by Apple. It's public, so it's kept in the
repo and included in the upload zip.

Private keys (for example the Sign in with Apple `.p8`) also go in this
folder on the server, but never in git.
