# Banner source

`build.js` runs `accounts_serializer.py` on made-up `example.com` accounts and draws what it prints, with every password and secret as dots.
It writes `../banner.png` and `../banner.gif`. `avatar.png` is the Daily Coding Problem mark.

It needs Node 22.12+, Python 3.12, FFmpeg and Google Chrome. Set `CHROME` to use another Chromium browser.

```shell
npm ci
npm run build
```

The Libre Franklin font is under the SIL Open Font License, in `LibreFranklin-OFL.txt`.
