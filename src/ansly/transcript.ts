export type CallSpeaker = 'Ansly' | 'Jamie';

export interface WordTiming {
  text: string;
  startSec: number;
  endSec: number;
}

export interface TranscriptTurn {
  id: string;
  speaker: CallSpeaker;
  text: string;
  startSec: number;
  endSec: number;
  words: WordTiming[];
}

export interface ScenarioVoiceManifest {
  durationSec: number;
  outcomeConfirmedAtSec: number;
  turns: TranscriptTurn[];
}

export interface RenderedWord extends WordTiming {
  index: number;
  isCurrent: boolean;
}

export interface RenderedTurn {
  id: string;
  speaker: CallSpeaker;
  text: string;
  startSec: number;
  endSec: number;
  isActiveTurn: boolean;
  visibleWords: RenderedWord[];
}

export interface TranscriptViewState {
  visibleTurns: RenderedTurn[];
  activeSpeaker: CallSpeaker | null;
  isPausedBetweenTurns: boolean;
}

export function computeTranscriptViewState(
  turns: TranscriptTurn[],
  currentTimeSec: number,
  hasStarted: boolean,
): TranscriptViewState {
  if (!hasStarted || turns.length === 0) {
    return {
      visibleTurns: [],
      activeSpeaker: null,
      isPausedBetweenTurns: false,
    };
  }

  const time = Math.max(0, currentTimeSec);
  const visibleTurns: RenderedTurn[] = [];
  let activeSpeaker: CallSpeaker | null = null;
  let isPausedBetweenTurns = false;

  for (let tIdx = 0; tIdx < turns.length; tIdx++) {
    const turn = turns[tIdx];
    if (time < turn.startSec) {
      break;
    }

    const nextTurn = turns[tIdx + 1];
    const withinThisTurn = time >= turn.startSec && time <= turn.endSec;
    const waitingBeforeNext = time > turn.endSec && (!nextTurn || time < nextTurn.startSec);

    if (withinThisTurn) {
      activeSpeaker = turn.speaker;
      isPausedBetweenTurns = false;
    } else if (waitingBeforeNext && nextTurn) {
      isPausedBetweenTurns = true;
    }

    const visibleWords: RenderedWord[] = [];
    for (let wIdx = 0; wIdx < turn.words.length; wIdx++) {
      const w = turn.words[wIdx];
      if (time < w.startSec) {
        break;
      }
      const nextWord = turn.words[wIdx + 1];
      const upperBound = nextWord ? nextWord.startSec : turn.endSec + 0.08;
      const isCurrent = withinThisTurn && time >= w.startSec && time < upperBound;

      visibleWords.push({
        ...w,
        index: wIdx,
        isCurrent,
      });
    }

    visibleTurns.push({
      id: turn.id,
      speaker: turn.speaker,
      text: turn.text,
      startSec: turn.startSec,
      endSec: turn.endSec,
      isActiveTurn: withinThisTurn,
      visibleWords,
    });
  }

  return {
    visibleTurns,
    activeSpeaker,
    isPausedBetweenTurns,
  };
}

export function isOutcomeConfirmed(
  outcomeConfirmedAtSec: number,
  currentTimeSec: number,
  hasStarted: boolean,
): boolean {
  if (!hasStarted) return false;
  return currentTimeSec >= outcomeConfirmedAtSec;
}
