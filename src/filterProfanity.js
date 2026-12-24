import profanity from 'leo-profanity'

profanity.loadDictionary('ru')

export function filterProfanity(text) {
  return text.replace(/[\p{L}\p{M}\p{N}]+/gu, (word) => profanity.clean(word))
}
