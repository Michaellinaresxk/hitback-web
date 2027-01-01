import { useI18n } from '../i18n/useI18n';

const KNOWN: Array<[RegExp, string]> = [
  [/ya respondiste|already answered/i, 'answered'],
  [/token|claimed|reclamado/i, 'seat'],
  [/room.*not found|sala/i, 'room'],
  [/fetch|network|timeout|conexi/i, 'connection'],
];

/** Errors come from the server in technical words: show what the player can do about it. */
export default function ErrorNote({ error }: { error: string | null }) {
  const { t } = useI18n();
  if (!error) return null;
  const key = KNOWN.find(([pattern]) => pattern.test(error))?.[1] ?? 'generic';
  return <div role="alert" className="hb-error">{t(`errors.${key}`)}</div>;
}
