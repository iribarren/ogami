import { playOrdinals, titleAddsToType } from '../journal/sceneLabels'
import type { Campaign } from './useCampaigns'

/** "Session 2 · Scene 1: Into the dark" (numbering the scenes of play only), or where play stands before that. */
export function playPosition(campaign: Campaign) {
  const session = campaign.sessions.find(({ number }) => number === campaign.currentSessionNumber)
  if (session === undefined) {
    // Between sessions: say which one ended, and only a campaign with none has not begun.
    const last = campaign.sessions.at(-1)
    return last === undefined ? 'No session yet' : `Session ${String(last.number)} ended`
  }
  const scene = session.scenes.find(({ number }) => number === campaign.currentSceneNumber)
  const sessionLabel = `Session ${String(session.number)}`
  if (scene === undefined) {
    return `${sessionLabel} · No scene yet`
  }
  // A title that only repeats the Scene Type ("Legwork 1") reads as the type alone.
  const title = titleAddsToType(scene.title, scene.sceneTypeName)
    ? scene.title
    : (scene.sceneTypeName ?? scene.title)
  const ordinal = playOrdinals(session.scenes).get(scene.number)
  return ordinal === undefined
    ? `${sessionLabel} · ${title}`
    : `${sessionLabel} · Scene ${String(ordinal)}: ${title}`
}
