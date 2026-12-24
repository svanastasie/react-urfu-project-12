import profanity from 'leo-profanity'

profanity.loadDictionary('ru')

export function filterProfanity(text) {
  return profanity.clean(text)
}
