const { test } = require('node:test')
const assert = require('node:assert/strict')
const iconv = require('iconv-lite')
const { detectEncodingToConvert } = require('./encoding')

const html = `<!DOCTYPE html>
<html lang="ja">
<head><meta charset="Shift_JIS"><title>手書きのお知らせ</title></head>
<body>
<h1>空港散歩</h1>
<p>本日は晴天なり。鳥取空港で撮影した写真を並べています。</p>
<p>会場は鳥取空港です。ご来場をお待ちしています。</p>
</body>
</html>
`
const css = `/* 見出しの色 */\nh1 { color: #c33; } /* 朱色 */\n.note::before { content: "お知らせ"; }\n`

const roundTrip = (text, encoding) => {
  const buffer = iconv.encode(text, encoding)
  const detected = detectEncodingToConvert(buffer)
  assert.ok(detected, `${encoding} を変換対象として検出できること`)
  assert.equal(iconv.decode(buffer, detected), text)
}

test('Shift_JIS の HTML を変換対象にする', () => roundTrip(html, 'Shift_JIS'))
test('EUC-JP の HTML を変換対象にする', () => roundTrip(html, 'EUC-JP'))
test('Shift_JIS の CSS を変換対象にする', () => roundTrip(css, 'Shift_JIS'))

test('UTF-8 のファイルは変換しない', () => {
  assert.equal(detectEncodingToConvert(Buffer.from(html, 'utf8')), null)
  assert.equal(detectEncodingToConvert(Buffer.from(`\ufeff${css}`, 'utf8')), null)
})

test('ASCII だけのファイルは変換しない', () => {
  assert.equal(detectEncodingToConvert(Buffer.from('body { margin: 0; }\n')), null)
})

test('日本語の少ない短い CSS でも Shift_JIS と EUC-JP を変換対象にする', () => {
  const shortCss = '/* 見出しの色 */\nh1 { color: #c33; }\n'
  roundTrip(shortCss, 'Shift_JIS')
  roundTrip(shortCss, 'EUC-JP')
})
