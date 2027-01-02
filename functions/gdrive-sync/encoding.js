const jschardet = require('jschardet')

// 日本語の旧来の文字コード。jschardet 4 は Shift_JIS を CP932 と返し、確信度も
// 0.7 前後、日本語が少ない短いファイルでは 0.2 台まで下がる。UTF-8 として読めない
// ファイルでこれらと判定されたら、確信度によらず変換する
const JAPANESE_LEGACY_ENCODINGS = ['SHIFT_JIS', 'CP932', 'WINDOWS-31J', 'EUC-JP']
const JAPANESE_MIN_CONFIDENCE = 0
const DEFAULT_MIN_CONFIDENCE = 0.8

const isValidUtf8 = (buffer) => {
  try {
    new TextDecoder('utf-8', { fatal: true }).decode(buffer)
    return true
  } catch {
    return false
  }
}

/**
 * UTF-8 に変換すべき文字コードを返す。変換が要らないときは null。
 * 正しい UTF-8 として読めるファイルは、判定結果によらず変換しない。
 */
const detectEncodingToConvert = (buffer) => {
  const detected = jschardet.detect(buffer)
  if (!detected || !detected.encoding) return null

  const encoding = detected.encoding.toUpperCase()
  if (encoding === 'UTF-8' || encoding === 'ASCII') return null
  if (isValidUtf8(buffer)) return null

  const minConfidence = JAPANESE_LEGACY_ENCODINGS.includes(encoding)
    ? JAPANESE_MIN_CONFIDENCE
    : DEFAULT_MIN_CONFIDENCE
  if (detected.confidence <= minConfidence) return null

  return detected.encoding
}

module.exports = { detectEncodingToConvert }
