import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Check,
  Eraser,
  Eye,
  EyeOff,
  Feather,
  Heart,
  Lightbulb,
  Link2,
  Pause,
  Pencil,
  Play,
  RotateCcw,
  Share2,
  Sparkles,
  Star,
  Timer,
  Trophy,
  Undo2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type {
  BankTile,
  CrossmathPuzzle,
  Language,
  NumberCell,
  SavedGameSession,
} from '../types';
import { getSiteById, getSiteText } from '../data/sites';
import { JOURNEY_STAGES } from '../data/journey';
import { calculateScore, evaluateEquations } from '../utils/crossmath';
import { shareOrDownloadScoreCard } from '../utils/shareCard';
import {
  formatDuration,
  GEEZ_ONES_CHART,
  GEEZ_TENS_CHART,
  toGeez,
} from '../utils/geez';
import { getTranslations } from '../utils/i18n';
import { soundEngine, triggerHaptic } from '../utils/sound';
import { EthiopianConfetti } from './EthiopianConfetti';
import { SiteImage } from './SiteImage';

interface CrossmathViewProps {
  puzzle: CrossmathPuzzle;
  initialSession?: SavedGameSession | null;
  language: Language;
  playerName: string;
  hintsRemaining: number;
  timedSolvedCount?: number;
  hasSeenTutorial?: boolean;
  showArabicHelper: boolean;
  autoCheckEquations: boolean;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  onToggleArabicHelper: () => void;
  onToggleSound: () => void;
  onConsumeHint: () => void;
  onDismissTutorial?: () => void;
  onSaveSession?: (session: SavedGameSession) => void;
  onClearSavedSession?: () => void;
  onExit: () => void;
  onNewPuzzle: () => void;
  onVictory: (summary: {
    score: number;
    durationSec: number;
    hintsUsed: number;
    mistakes: number;
    wasPureGeez: boolean;
  }) => void;
}

interface HistorySnapshot {
  gridPlaced: Record<string, string | null>;
  bankUsed: Record<string, string | null>;
}

function cloneStateForHistory(puzzle: CrossmathPuzzle): HistorySnapshot {
  const gridPlaced: Record<string, string | null> = {};
  for (const row of puzzle.grid) {
    for (const cell of row) {
      if (cell.kind === 'number' && !cell.isGiven) {
        gridPlaced[`${cell.row},${cell.col}`] = cell.placedTileId;
      }
    }
  }
  const bankUsed: Record<string, string | null> = {};
  for (const tile of puzzle.bank) {
    bankUsed[tile.id] = tile.usedAtKey;
  }
  return { gridPlaced, bankUsed };
}

export function CrossmathView({
  puzzle: initialPuzzle,
  initialSession = null,
  language,
  playerName,
  hintsRemaining,
  timedSolvedCount = 0,
  hasSeenTutorial = true,
  showArabicHelper,
  autoCheckEquations,
  soundEnabled,
  hapticsEnabled,
  onToggleArabicHelper,
  onToggleSound,
  onConsumeHint,
  onDismissTutorial,
  onSaveSession,
  onClearSavedSession,
  onExit,
  onNewPuzzle,
  onVictory,
}: CrossmathViewProps) {
  const t = getTranslations(language);
  const initialMatched =
    initialSession && initialSession.puzzle.id === initialPuzzle.id
      ? initialSession
      : null;
  const [puzzle, setPuzzle] = useState<CrossmathPuzzle>(initialPuzzle);
  const [selectedCellKey, setSelectedCellKey] = useState<string | null>(null);
  const [selectedTileId, setSelectedTileId] = useState<string | null>(null);
  const [draggingTileId, setDraggingTileId] = useState<string | null>(null);
  const [dragOverKey, setDragOverKey] = useState<string | null>(null);
  const [history, setHistory] = useState<HistorySnapshot[]>([]);
  const [elapsedSec, setElapsedSec] = useState<number>(
    initialMatched ? initialMatched.elapsedSec : 0
  );
  const [hintsUsed, setHintsUsed] = useState<number>(
    initialMatched ? initialMatched.hintsUsed : 0
  );
  const [mistakes, setMistakes] = useState<number>(
    initialMatched ? initialMatched.mistakes : 0
  );
  const [usedArabicHelper, setUsedArabicHelper] = useState<boolean>(
    initialMatched ? initialMatched.usedArabicHelper || showArabicHelper : showArabicHelper
  );
  const [hintBanner, setHintBanner] = useState<{
    cellKey: string;
    message: string;
    isClueOnly: boolean;
  } | null>(null);
  const [showGuideDrawer, setShowGuideDrawer] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isSharingCard, setIsSharingCard] = useState(false);
  const [shareToast, setShareToast] = useState<string | null>(null);
  const [victoryData, setVictoryData] = useState<{
    score: number;
    durationSec: number;
    hintsUsed: number;
    mistakes: number;
    wasPureGeez: boolean;
  } | null>(null);
  const [checkFeedback, setCheckFeedback] = useState<string | null>(null);
  const [shakingKeys, setShakingKeys] = useState<Set<string>>(new Set());
  const [snappingKey, setSnappingKey] = useState<string | null>(null);
  const [notesMode, setNotesMode] = useState(false);
  const [cellNotes, setCellNotes] = useState<Record<string, number[]>>({});

  const solvedEqIdsRef = useRef<Set<string>>(new Set());
  const wrongEqIdsRef = useRef<Set<string>>(new Set());
  const hasReportedVictoryRef = useRef(false);
  const digitBufferRef = useRef('');
  const digitTimerRef = useRef<number | null>(null);
  const puzzleRef = useRef<CrossmathPuzzle>(puzzle);
  puzzleRef.current = puzzle;
  const initialSessionRef = useRef(initialSession);
  initialSessionRef.current = initialSession;
  const showArabicHelperRef = useRef(showArabicHelper);
  showArabicHelperRef.current = showArabicHelper;
  const onSaveSessionRef = useRef(onSaveSession);
  onSaveSessionRef.current = onSaveSession;
  const timersRef = useRef<number[]>([]);

  const scheduleTimeout = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((tId) => tId !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
  }, []);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const MAX_MISTAKES = 3;
  const TIMED_PRACTICE_SEC = 60;
  const isTimed = puzzle.mode === 'timed';
  const isZen = puzzle.mode === 'zen';
  const isJourney = puzzle.mode === 'journey';
  const isUnrecorded = isTimed || isZen;
  const hasNextJourneyStage =
    isJourney &&
    typeof puzzle.journeyStageIndex === 'number' &&
    puzzle.journeyStageIndex + 1 < JOURNEY_STAGES.length;
  const timedLevel =
    puzzle.difficulty === 'hard' ? 3 : puzzle.difficulty === 'medium' ? 2 : 1;
  const timeRemaining = isTimed ? Math.max(0, TIMED_PRACTICE_SEC - elapsedSec) : 0;
  const isTimeUp = isTimed && timeRemaining === 0 && !victoryData;
  const isGameOver = !isZen && mistakes >= MAX_MISTAKES;
  const remainingHearts = Math.max(0, MAX_MISTAKES - mistakes);

  // Reset internal state when a fresh puzzle instance arrives (or hydrate matching saved session)
  useEffect(() => {
    const saved = initialSessionRef.current;
    const matched = saved && saved.puzzle.id === initialPuzzle.id ? saved : null;
    const helperOn = showArabicHelperRef.current;
    setPuzzle(initialPuzzle);
    setSelectedCellKey(null);
    setSelectedTileId(null);
    setHistory([]);
    setElapsedSec(matched ? matched.elapsedSec : 0);
    setHintsUsed(matched ? matched.hintsUsed : 0);
    setMistakes(matched ? matched.mistakes : 0);
    setUsedArabicHelper(matched ? matched.usedArabicHelper || helperOn : helperOn);
    setHintBanner(null);
    setVictoryData(null);
    setCheckFeedback(null);
    setIsPaused(false);
    setShareToast(null);
    setNotesMode(false);
    setCellNotes({});
    digitBufferRef.current = '';
    solvedEqIdsRef.current = new Set();
    wrongEqIdsRef.current = new Set();
    hasReportedVictoryRef.current = false;
  }, [initialPuzzle]);

  // Mark Pure Ge'ez bonus as ineligible once Arabic helper is enabled during play
  useEffect(() => {
    if (showArabicHelper && !victoryData && !isGameOver && !isTimeUp) {
      setUsedArabicHelper(true);
    }
  }, [showArabicHelper, victoryData, isGameOver, isTimeUp]);

  // Clear digit buffer timer on unmount
  useEffect(() => {
    return () => {
      if (digitTimerRef.current !== null) {
        window.clearTimeout(digitTimerRef.current);
      }
    };
  }, []);

  // Game timer (pauses on victory, game over, time up, manual pause, or Zen mode)
  useEffect(() => {
    if (isZen || victoryData || isGameOver || isTimeUp || isPaused) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [isZen, victoryData, isGameOver, isTimeUp, isPaused]);

  const evalResult = useMemo(() => evaluateEquations(puzzle), [puzzle]);
  const bankMap = useMemo(
    () => new Map<string, BankTile>(puzzle.bank.map((t) => [t.id, t])),
    [puzzle.bank]
  );

  // Map equals cell coordinate -> equation status for clear non-hue-only icon feedback
  const equalsStatusMap = useMemo(() => {
    const map = new Map<string, 'incomplete' | 'correct' | 'wrong'>();
    for (const eq of puzzle.equations) {
      const ev = evalResult.evaluations.find((e) => e.equationId === eq.id);
      if (ev) {
        const eqCoord = eq.cells[3];
        const key = `${eqCoord.row},${eqCoord.col}`;
        const prev = map.get(key);
        if (ev.status === 'wrong') map.set(key, 'wrong');
        else if (ev.status === 'correct' && prev !== 'wrong') map.set(key, 'correct');
        else if (!prev) map.set(key, 'incomplete');
      }
    }
    return map;
  }, [puzzle.equations, evalResult.evaluations]);

  // Highlight all cells & operators belonging to equations crossing the focused cell
  const activeEquationKeys = useMemo(() => {
    const focusKey = selectedCellKey ?? hintBanner?.cellKey ?? null;
    const keys = new Set<string>();
    if (!focusKey) return keys;
    const [fr, fc] = focusKey.split(',').map(Number);
    for (const eq of puzzle.equations) {
      if (eq.cells.some((pt) => pt.row === fr && pt.col === fc)) {
        for (const pt of eq.cells) {
          keys.add(`${pt.row},${pt.col}`);
        }
      }
    }
    return keys;
  }, [puzzle.equations, selectedCellKey, hintBanner?.cellKey]);

  // Count filled vs total blanks
  const blankStats = useMemo(() => {
    let total = 0;
    let filled = 0;
    for (const row of puzzle.grid) {
      for (const cell of row) {
        if (cell.kind === 'number' && !cell.isGiven) {
          total++;
          if (cell.placedTileId) filled++;
        }
      }
    }
    return { total, filled };
  }, [puzzle.grid]);

  // Track latest session snapshot for auto-save on exit/unmount without re-rendering App every second
  const latestSessionRef = useRef<{
    session: SavedGameSession;
    filled: number;
    skipSave: boolean;
    finished: boolean;
  }>({
    session: { puzzle, elapsedSec, mistakes, hintsUsed, usedArabicHelper },
    filled: blankStats.filled,
    skipSave: isUnrecorded,
    finished: Boolean(victoryData || isGameOver),
  });
  latestSessionRef.current = {
    session: { puzzle, elapsedSec, mistakes, hintsUsed, usedArabicHelper },
    filled: blankStats.filled,
    skipSave: isUnrecorded,
    finished: Boolean(victoryData || isGameOver),
  };

  // Auto-save unfinished classic/daily games on meaningful progress changes
  useEffect(() => {
    if (isUnrecorded) return;
    if (isGameOver) {
      onClearSavedSession?.();
      return;
    }
    if (victoryData || blankStats.filled === 0) return;
    onSaveSession?.({
      puzzle,
      elapsedSec,
      mistakes,
      hintsUsed,
      usedArabicHelper,
    });
    // Intentionally omit elapsedSec so App doesn't re-render every second; exit/unmount saves latest time.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    isUnrecorded,
    isGameOver,
    victoryData,
    blankStats.filled,
    puzzle,
    mistakes,
    hintsUsed,
    usedArabicHelper,
    onSaveSession,
    onClearSavedSession,
  ]);

  // Persist latest elapsed time if component unmounts while mid-game
  useEffect(() => {
    return () => {
      const latest = latestSessionRef.current;
      if (!latest.skipSave && !latest.finished && latest.filled > 0) {
        onSaveSessionRef.current?.(latest.session);
      }
    };
  }, []);

  const handleExit = useCallback(() => {
    const latest = latestSessionRef.current;
    if (!latest.skipSave && !latest.finished && latest.filled > 0) {
      onSaveSessionRef.current?.(latest.session);
    }
    onExit();
  }, [onExit]);

  // React to newly solved / wrong equations & overall victory
  useEffect(() => {
    if (hasReportedVictoryRef.current || isGameOver || isTimeUp) return;

    const newSolved = new Set<string>();
    const newWrong = new Set<string>();
    let playedSolved = false;
    let playedWrong = false;
    const wrongCells = new Set<string>();

    for (const ev of evalResult.evaluations) {
      if (ev.status === 'correct') {
        newSolved.add(ev.equationId);
        if (!solvedEqIdsRef.current.has(ev.equationId) && autoCheckEquations) {
          playedSolved = true;
        }
      } else if (ev.status === 'wrong') {
        newWrong.add(ev.equationId);
        if (!wrongEqIdsRef.current.has(ev.equationId) && autoCheckEquations) {
          playedWrong = true;
          const eqDef = puzzle.equations.find((e) => e.id === ev.equationId);
          if (eqDef) {
            [eqDef.cells[0], eqDef.cells[2], eqDef.cells[4]].forEach((pt) => {
              wrongCells.add(`${pt.row},${pt.col}`);
            });
          }
        }
      }
    }

    if (autoCheckEquations) {
      solvedEqIdsRef.current = newSolved;
      wrongEqIdsRef.current = newWrong;
    }

    if (evalResult.allFilled && evalResult.allCorrect) {
      hasReportedVictoryRef.current = true;
      triggerHaptic([40, 40, 80], hapticsEnabled);
      const wasPureGeez = !usedArabicHelper;
      const score = calculateScore(
        puzzle.difficulty,
        elapsedSec,
        hintsUsed,
        mistakes,
        puzzle.mode === 'daily',
        wasPureGeez
      );
      const summary = {
        score,
        durationSec: elapsedSec,
        hintsUsed,
        mistakes,
        wasPureGeez,
      };
      setVictoryData(summary);
      onVictory(summary);
      return;
    }

    if (playedWrong) {
      soundEngine.equationError();
      triggerHaptic([35, 30, 35], hapticsEnabled);
      if (!isZen) {
        setMistakes((m) => m + 1);
      }
      setShakingKeys(wrongCells);
      scheduleTimeout(() => setShakingKeys(new Set()), 260);
    } else if (playedSolved) {
      soundEngine.equationSolved();
      triggerHaptic(22, hapticsEnabled);
    }
  }, [
    evalResult,
    autoCheckEquations,
    puzzle.equations,
    puzzle.difficulty,
    puzzle.mode,
    elapsedSec,
    hintsUsed,
    mistakes,
    usedArabicHelper,
    hapticsEnabled,
    isGameOver,
    isTimeUp,
    isZen,
    onVictory,
    scheduleTimeout,
  ]);

  const placeTileInCell = useCallback(
    (tileId: string, row: number, col: number) => {
      const targetKey = `${row},${col}`;
      const current = puzzleRef.current;
      const currentCell = current.grid[row][col];
      if (currentCell.kind !== 'number' || currentCell.isGiven) return;
      if (!current.bank.some((t) => t.id === tileId)) return;

      // Save undo snapshot outside setPuzzle updater to avoid duplicates in Strict Mode
      setHistory((h) => [...h.slice(-29), cloneStateForHistory(current)]);

      setPuzzle((prev) => {
        const cell = prev.grid[row][col];
        if (cell.kind !== 'number' || cell.isGiven) return prev;
        const tile = prev.bank.find((t) => t.id === tileId);
        if (!tile) return prev;

        const nextGrid = prev.grid.map((r) => r.map((c) => ({ ...c })));
        const nextBank = prev.bank.map((t) => ({ ...t }));

        const movingTile = nextBank.find((t) => t.id === tileId)!;
        const existingTileIdAtTarget = (nextGrid[row][col] as NumberCell).placedTileId;
        const originKey = movingTile.usedAtKey;

        // Clear old slot of movingTile if any
        if (originKey) {
          const [or, oc] = originKey.split(',').map(Number);
          const originCell = nextGrid[or][oc] as NumberCell;
          if (originCell.kind === 'number') {
            originCell.placedTileId = null;
          }
        }

        // If target already has a tile, return it to bank (or swap to origin slot!)
        if (existingTileIdAtTarget && existingTileIdAtTarget !== tileId) {
          const displaced = nextBank.find((t) => t.id === existingTileIdAtTarget);
          if (displaced) {
            if (originKey) {
              const [or, oc] = originKey.split(',').map(Number);
              (nextGrid[or][oc] as NumberCell).placedTileId = displaced.id;
              displaced.usedAtKey = originKey;
            } else {
              displaced.usedAtKey = null;
            }
          }
        }

        // Place moving tile
        (nextGrid[row][col] as NumberCell).placedTileId = tileId;
        movingTile.usedAtKey = targetKey;

        return { ...prev, grid: nextGrid, bank: nextBank };
      });

      soundEngine.placeTile();
      triggerHaptic(14, hapticsEnabled);
      setCellNotes((prev) => {
        if (!prev[targetKey]) return prev;
        const next = { ...prev };
        delete next[targetKey];
        return next;
      });
      setSnappingKey(targetKey);
      scheduleTimeout(() => setSnappingKey((curr) => (curr === targetKey ? null : curr)), 240);
      setSelectedTileId(null);

      // Auto-jump to the next empty blank in reading order (wrapping around)
      const editableSlots: Array<{ row: number; col: number; empty: boolean }> = [];
      for (const r of current.grid) {
        for (const c of r) {
          if (c.kind === 'number' && !c.isGiven) {
            const isTarget = c.row === row && c.col === col;
            const originTile = current.bank.find((t) => t.id === tileId);
            const wasOrigin = originTile?.usedAtKey === `${c.row},${c.col}`;
            const targetHadTile = Boolean(
              (current.grid[row][col] as NumberCell).placedTileId
            );
            const willBeEmpty = isTarget
              ? false
              : wasOrigin && !targetHadTile
              ? true
              : !c.placedTileId;
            editableSlots.push({ row: c.row, col: c.col, empty: willBeEmpty });
          }
        }
      }
      const placedIdx = editableSlots.findIndex((s) => s.row === row && s.col === col);
      let nextEmptyKey: string | null = null;
      if (editableSlots.length > 0) {
        for (let offset = 1; offset <= editableSlots.length; offset++) {
          const candidate = editableSlots[(placedIdx + offset) % editableSlots.length];
          if (candidate.empty) {
            nextEmptyKey = `${candidate.row},${candidate.col}`;
            break;
          }
        }
      }
      setSelectedCellKey(nextEmptyKey);
      setCheckFeedback(null);
      if (hintBanner?.cellKey === targetKey) {
        setHintBanner(null);
      }
    },
    [hapticsEnabled, hintBanner, scheduleTimeout]
  );

  const removeTileFromCell = useCallback(
    (row: number, col: number) => {
      const cell = puzzle.grid[row][col];
      if (cell.kind !== 'number' || cell.isGiven || !cell.placedTileId) return;

      setHistory((h) => [...h.slice(-29), cloneStateForHistory(puzzle)]);

      setPuzzle((prev) => {
        const nextGrid = prev.grid.map((r) => r.map((c) => ({ ...c })));
        const nextBank = prev.bank.map((t) => ({ ...t }));
        const target = nextGrid[row][col] as NumberCell;
        if (!target.placedTileId) return prev;
        const tile = nextBank.find((t) => t.id === target.placedTileId);
        if (tile) tile.usedAtKey = null;
        target.placedTileId = null;
        return { ...prev, grid: nextGrid, bank: nextBank };
      });

      soundEngine.removeTile();
      triggerHaptic(10, hapticsEnabled);
      setSelectedCellKey(null);
      setCheckFeedback(null);
    },
    [puzzle, hapticsEnabled]
  );

  const handleCellClick = (row: number, col: number) => {
    if (isPaused || isGameOver || isTimeUp || victoryData) return;
    const cell = puzzle.grid[row][col];
    if (cell.kind !== 'number' || cell.isGiven) return;
    const key = `${row},${col}`;

    if (selectedTileId) {
      placeTileInCell(selectedTileId, row, col);
      return;
    }

    if (selectedCellKey === key && cell.placedTileId) {
      removeTileFromCell(row, col);
      return;
    }

    soundEngine.tap();
    setSelectedCellKey(selectedCellKey === key ? null : key);
  };

  const handleBankTileClick = (tile: BankTile) => {
    if (isPaused || isGameOver || isTimeUp || victoryData) return;
    if (tile.usedAtKey) return;

    if (selectedCellKey) {
      const [r, c] = selectedCellKey.split(',').map(Number);
      const cell = puzzle.grid[r]?.[c];
      if (notesMode && cell && cell.kind === 'number' && !cell.isGiven && !cell.placedTileId) {
        soundEngine.tap();
        setCellNotes((prev) => {
          const existing = prev[selectedCellKey] ?? [];
          const has = existing.includes(tile.value);
          const nextList = has
            ? existing.filter((v) => v !== tile.value)
            : [...existing, tile.value].slice(-4).sort((a, b) => a - b);
          const next = { ...prev };
          if (nextList.length === 0) {
            delete next[selectedCellKey];
          } else {
            next[selectedCellKey] = nextList;
          }
          return next;
        });
        return;
      }
      placeTileInCell(tile.id, r, c);
      return;
    }

    soundEngine.tap();
    setSelectedTileId((curr) => (curr === tile.id ? null : tile.id));
  };

  const handleRetryPuzzle = () => {
    soundEngine.tap();
    if (!isUnrecorded) {
      onClearSavedSession?.();
    }
    setPuzzle(initialPuzzle);
    setSelectedCellKey(null);
    setSelectedTileId(null);
    setHistory([]);
    setElapsedSec(0);
    setHintsUsed(0);
    setMistakes(0);
    setUsedArabicHelper(showArabicHelper);
    setHintBanner(null);
    setCheckFeedback(null);
    setIsPaused(false);
    setShareToast(null);
    setNotesMode(false);
    setCellNotes({});
    setShakingKeys(new Set());
    digitBufferRef.current = '';
    solvedEqIdsRef.current = new Set();
    wrongEqIdsRef.current = new Set();
    hasReportedVictoryRef.current = false;
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const last = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setPuzzle((prev) => {
      const nextGrid = prev.grid.map((r) =>
        r.map((c) => {
          if (c.kind === 'number' && !c.isGiven) {
            return { ...c, placedTileId: last.gridPlaced[`${c.row},${c.col}`] ?? null };
          }
          return { ...c };
        })
      );
      const nextBank = prev.bank.map((t) => ({
        ...t,
        usedAtKey: last.bankUsed[t.id] ?? null,
      }));
      return { ...prev, grid: nextGrid, bank: nextBank };
    });
    soundEngine.removeTile();
    setSelectedCellKey(null);
    setSelectedTileId(null);
    setCheckFeedback(null);
  };

  const handleEraseSelected = () => {
    if (!selectedCellKey) return;
    const [r, c] = selectedCellKey.split(',').map(Number);
    const cell = puzzle.grid[r]?.[c];
    if (cell && cell.kind === 'number' && !cell.isGiven && !cell.placedTileId && cellNotes[selectedCellKey]) {
      soundEngine.removeTile();
      setCellNotes((prev) => {
        const next = { ...prev };
        delete next[selectedCellKey];
        return next;
      });
      return;
    }
    removeTileFromCell(r, c);
  };

  const handleClearAll = () => {
    const hasNotes = Object.keys(cellNotes).length > 0;
    if (blankStats.filled === 0 && !hasNotes) return;
    if (blankStats.filled > 0) {
      setHistory((h) => [...h.slice(-29), cloneStateForHistory(puzzle)]);
      setPuzzle((prev) => ({
        ...prev,
        grid: prev.grid.map((r) =>
          r.map((c) => (c.kind === 'number' && !c.isGiven ? { ...c, placedTileId: null } : { ...c }))
        ),
        bank: prev.bank.map((t) => ({ ...t, usedAtKey: null })),
      }));
    }
    setCellNotes({});
    soundEngine.removeTile();
    setSelectedCellKey(null);
    setSelectedTileId(null);
    setHintBanner(null);
    setCheckFeedback(null);
  };

  /** Tier 1 Clue (free!) or Tier 2 Reveal (consumes 1 hint) */
  const handleSmartHint = (mode: 'clue' | 'reveal') => {
    // Prefer selected blank/wrong cell, otherwise pick first empty or incorrect cell
    let targetCell: NumberCell | null = null;
    if (selectedCellKey) {
      const [sr, sc] = selectedCellKey.split(',').map(Number);
      const candidate = puzzle.grid[sr][sc];
      if (candidate.kind === 'number' && !candidate.isGiven) {
        const currentVal = candidate.placedTileId ? bankMap.get(candidate.placedTileId)?.value : null;
        if (currentVal !== candidate.solution) targetCell = candidate;
      }
    }

    if (!targetCell) {
      // First look for an empty blank inside an equation with only 1 blank left
      for (const eq of puzzle.equations) {
        const blanks = [eq.cells[0], eq.cells[2], eq.cells[4]]
          .map((pt) => puzzle.grid[pt.row][pt.col] as NumberCell)
          .filter((c) => !c.isGiven && !c.placedTileId);
        if (blanks.length === 1) {
          targetCell = blanks[0];
          break;
        }
      }
    }

    if (!targetCell) {
      for (const row of puzzle.grid) {
        for (const cell of row) {
          if (cell.kind === 'number' && !cell.isGiven) {
            const val = cell.placedTileId ? bankMap.get(cell.placedTileId)?.value : null;
            if (val !== cell.solution) {
              targetCell = cell;
              break;
            }
          }
        }
        if (targetCell) break;
      }
    }

    if (!targetCell) return;

    const targetKey = `${targetCell.row},${targetCell.col}`;
    const parentEq = puzzle.equations.find((eq) =>
      [eq.cells[0], eq.cells[2], eq.cells[4]].some(
        (pt) => pt.row === targetCell!.row && pt.col === targetCell!.col
      )
    );

    if (mode === 'clue') {
      soundEngine.tap();
      setSelectedCellKey(targetKey);
      let message = t.crossmath.focusSlot;
      if (parentEq) {
        const cA = puzzle.grid[parentEq.cells[0].row][parentEq.cells[0].col] as NumberCell;
        const cB = puzzle.grid[parentEq.cells[2].row][parentEq.cells[2].col] as NumberCell;
        const cR = puzzle.grid[parentEq.cells[4].row][parentEq.cells[4].col] as NumberCell;
        const sym = (c: NumberCell) =>
          c.row === targetCell!.row && c.col === targetCell!.col
            ? '□'
            : c.isGiven || c.placedTileId
            ? toGeez(c.isGiven ? c.solution : bankMap.get(c.placedTileId!)?.value ?? c.solution)
            : '□';
        const dir =
          parentEq.orientation === 'h' ? t.crossmath.rowEquation : t.crossmath.columnEquation;
        message =
          language === 'am'
            ? `${dir}: ${sym(cA)} ${parentEq.operators[0]} ${sym(cB)} = ${sym(cR)}`
            : `Look at the ${dir} equation: ${sym(cA)} ${parentEq.operators[0]} ${sym(cB)} = ${sym(cR)}`;
      }
      setHintBanner({ cellKey: targetKey, message, isClueOnly: true });
      return;
    }

    // Reveal mode consumes 1 hint
    if (hintsRemaining <= 0) {
      setCheckFeedback(t.crossmath.noHintsLeft);
      return;
    }

    // Find an unused tile matching solution (or even a misplaced matching tile)
    const exactTile =
      puzzle.bank.find((tItem) => tItem.value === targetCell!.solution && tItem.usedAtKey === null) ??
      puzzle.bank.find((tItem) => {
        if (tItem.value !== targetCell!.solution) return false;
        if (!tItem.usedAtKey) return true;
        const [ur, uc] = tItem.usedAtKey.split(',').map(Number);
        const other = puzzle.grid[ur][uc] as NumberCell;
        return other.solution !== tItem.value;
      });

    if (!exactTile) return;

    onConsumeHint();
    setHintsUsed((u) => u + 1);
    soundEngine.hint();
    triggerHaptic([20, 25, 40], hapticsEnabled);
    placeTileInCell(exactTile.id, targetCell.row, targetCell.col);
    setHintBanner({
      cellKey: targetKey,
      message: t.crossmath.placedIntoSlot(
        toGeez(targetCell.solution),
        showArabicHelper ? ` (${targetCell.solution})` : ''
      ),
      isClueOnly: false,
    });
  };

  const handleManualCheck = () => {
    soundEngine.tap();
    if (evalResult.allFilled && evalResult.allCorrect) return;
    const wrongEvals = evalResult.evaluations.filter((e) => e.status === 'wrong');
    const wrongCount = wrongEvals.length;
    const openCount = blankStats.total - blankStats.filled;

    if (wrongCount > 0) {
      soundEngine.equationError();
      setCheckFeedback(t.crossmath.equationsNeedAttention(wrongCount));
      // Enforce the 3-heart limit even when Auto-Check is disabled
      if (!autoCheckEquations) {
        const currentWrongIds = new Set(wrongEvals.map((e) => e.equationId));
        const hasNewWrong = wrongEvals.some((e) => !wrongEqIdsRef.current.has(e.equationId));
        wrongEqIdsRef.current = currentWrongIds;
        if (hasNewWrong) {
          const wrongCells = new Set<string>();
          for (const ev of wrongEvals) {
            const eqDef = puzzle.equations.find((e) => e.id === ev.equationId);
            if (eqDef) {
              [eqDef.cells[0], eqDef.cells[2], eqDef.cells[4]].forEach((pt) => {
                wrongCells.add(`${pt.row},${pt.col}`);
              });
            }
          }
          triggerHaptic([35, 30, 35], hapticsEnabled);
          if (!isZen) {
            setMistakes((m) => m + 1);
          }
          setShakingKeys(wrongCells);
          scheduleTimeout(() => setShakingKeys(new Set()), 260);
        }
      }
    } else {
      if (!autoCheckEquations) {
        wrongEqIdsRef.current = new Set();
      }
      if (openCount > 0) {
        setCheckFeedback(t.crossmath.allGoodRemaining(openCount));
      }
    }
  };

  const handleShareCard = async () => {
    if (!victoryData || isSharingCard) return;
    soundEngine.tap();
    setIsSharingCard(true);
    setShareToast(null);
    const result = await shareOrDownloadScoreCard({
      puzzle,
      language,
      playerName,
      score: victoryData.score,
      durationSec: victoryData.durationSec,
      mistakes: victoryData.mistakes,
      hintsUsed: victoryData.hintsUsed,
      timedSolvedCount,
      mode: puzzle.mode,
      difficulty: puzzle.difficulty,
      dateKey: puzzle.dateKey ?? new Date().toISOString().slice(0, 10),
    });
    setIsSharingCard(false);
    setShareToast(
      result === 'shared'
        ? t.crossmath.cardShared
        : result === 'downloaded'
        ? t.crossmath.cardSaved
        : t.crossmath.cardFailed
    );
    scheduleTimeout(() => setShareToast(null), 2600);
  };

  // Desktop keyboard shortcuts (Arrow navigation, multi-digit placement, Undo, Pause, Clue, Check, Mute)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      const key = e.key;
      const lower = key.toLowerCase();

      // Mute toggle works anytime (including victory screen!)
      if (lower === 'm' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        onToggleSound();
        return;
      }

      if (key === 'Escape') {
        if (showGuideDrawer) {
          setShowGuideDrawer(false);
        } else if (selectedCellKey || selectedTileId) {
          setSelectedCellKey(null);
          setSelectedTileId(null);
        } else if (!victoryData && !isGameOver && !isTimeUp) {
          soundEngine.tap();
          setIsPaused((p) => !p);
        }
        return;
      }

      if (victoryData || isGameOver || isTimeUp || showGuideDrawer) return;

      if (lower === 'p' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        soundEngine.tap();
        setIsPaused((p) => !p);
        return;
      }

      if (isPaused) return;

      // Undo (Z or Ctrl/Cmd+Z)
      if (lower === 'z' && !e.altKey) {
        e.preventDefault();
        handleUndo();
        return;
      }

      if (lower === 'h' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        handleSmartHint('clue');
        return;
      }

      if (lower === 'c' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        handleManualCheck();
        return;
      }

      if (key === 'Backspace' || key === 'Delete') {
        if (selectedCellKey) {
          e.preventDefault();
          const [r, c] = selectedCellKey.split(',').map(Number);
          removeTileFromCell(r, c);
        }
        return;
      }

      // Arrow key navigation across editable number cells
      if (
        key === 'ArrowUp' ||
        key === 'ArrowDown' ||
        key === 'ArrowLeft' ||
        key === 'ArrowRight'
      ) {
        e.preventDefault();
        const editable: Array<{ row: number; col: number }> = [];
        for (const row of puzzle.grid) {
          for (const cell of row) {
            if (cell.kind === 'number' && !cell.isGiven) {
              editable.push({ row: cell.row, col: cell.col });
            }
          }
        }
        if (editable.length === 0) return;

        if (!selectedCellKey) {
          const firstEmpty =
            editable.find((pt) => !(puzzle.grid[pt.row][pt.col] as NumberCell).placedTileId) ??
            editable[0];
          setSelectedCellKey(`${firstEmpty.row},${firstEmpty.col}`);
          return;
        }

        const [cr, cc] = selectedCellKey.split(',').map(Number);
        const dir =
          key === 'ArrowUp'
            ? { dr: -1, dc: 0 }
            : key === 'ArrowDown'
            ? { dr: 1, dc: 0 }
            : key === 'ArrowLeft'
            ? { dr: 0, dc: -1 }
            : { dr: 0, dc: 1 };

        let best: { row: number; col: number } | null = null;
        let bestScore = Infinity;
        for (const pt of editable) {
          const dRow = pt.row - cr;
          const dCol = pt.col - cc;
          if (dir.dr !== 0 && Math.sign(dRow) !== dir.dr) continue;
          if (dir.dc !== 0 && Math.sign(dCol) !== dir.dc) continue;
          const primary = Math.abs(dir.dr !== 0 ? dRow : dCol);
          const secondary = Math.abs(dir.dr !== 0 ? dCol : dRow);
          const score = primary * 10 + secondary;
          if (score < bestScore) {
            bestScore = score;
            best = pt;
          }
        }
        if (best) {
          setSelectedCellKey(`${best.row},${best.col}`);
        }
        return;
      }

      if ((key === 'n' || key === 'N') && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        soundEngine.tap();
        setNotesMode((prev) => !prev);
        return;
      }

      // Smart multi-digit entry for matching unused bank tiles
      if (/^[0-9]$/.test(key) && selectedCellKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        const [sr, sc] = selectedCellKey.split(',').map(Number);
        const nextBuffer = (digitBufferRef.current + key).slice(-3);
        digitBufferRef.current = nextBuffer;
        if (digitTimerRef.current !== null) {
          window.clearTimeout(digitTimerRef.current);
        }

        const unused = puzzle.bank.filter((b) => b.usedAtKey === null);
        const exactMatch = unused.find((b) => String(b.value) === nextBuffer);
        const hasLongerPrefix = unused.some(
          (b) => String(b.value).startsWith(nextBuffer) && String(b.value).length > nextBuffer.length
        );

        if (exactMatch && !hasLongerPrefix) {
          digitBufferRef.current = '';
          placeTileInCell(exactMatch.id, sr, sc);
        } else {
          digitTimerRef.current = window.setTimeout(() => {
            const buf = digitBufferRef.current;
            digitBufferRef.current = '';
            const currentUnused = puzzleRef.current.bank.filter((b) => b.usedAtKey === null);
            const fallback = currentUnused.find((b) => String(b.value) === buf);
            if (fallback) {
              placeTileInCell(fallback.id, sr, sc);
            }
          }, 420);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const site = getSiteById(puzzle.rewardSiteId);
  const siteText = getSiteText(site, language);
  const isCompactGrid = puzzle.cols <= 5;
  const unusedBankTiles = puzzle.bank;

  return (
    <div className="relative mx-auto flex h-dvh w-full max-w-5xl flex-col overflow-hidden px-2.5 py-2 sm:px-5 sm:py-3 md:h-[calc(100dvh-4rem)]">
      {/* Compact Game HUD */}
      <header className="mb-2 flex shrink-0 items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={handleExit}
            aria-label={t.crossmath.backHome}
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#E2E6DF] bg-white text-[#131A16] transition-colors hover:bg-[#F1F4EF] dark:border-[#24332E] dark:bg-[#141D1A] dark:text-[#F1F5F2] dark:hover:bg-[#1E2B26]"
          >
            <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>
          <div className="min-w-0">
            <h1
              className={`truncate text-sm font-bold leading-tight text-[#131A16] dark:text-[#F1F5F2] sm:text-base ${
                language === 'am' ? 'font-geez' : 'font-display'
              }`}
            >
              {isTimed
                ? t.crossmath.drillLevel(timedLevel, t.difficulty[puzzle.difficulty])
                : isZen
                ? t.crossmath.zenTitle
                : isJourney
                ? t.crossmath.journeyTitle(siteText.name)
                : puzzle.mode === 'daily'
                ? t.crossmath.dailyChallenge
                : t.crossmath.modeTitle(t.difficulty[puzzle.difficulty])}
            </h1>
            <p className="flex items-center gap-1.5 truncate text-[11px] text-[#5A6760] tabular-nums dark:text-[#9AA9A1] sm:text-xs">
              {isTimed ? (
                <>
                  <span
                    className={`inline-flex items-center gap-1 font-bold ${
                      timeRemaining <= 10
                        ? 'text-[#9C574F] dark:text-[#DFA39B]'
                        : 'text-[#63422A] dark:text-[#DFC8A9]'
                    }`}
                  >
                    <Timer className="h-3 w-3" />
                    {formatDuration(timeRemaining)}
                  </span>
                  <span>
                    · {blankStats.filled}/{blankStats.total} {t.crossmath.filled}
                  </span>
                  {timedSolvedCount > 0 && (
                    <span>· {t.crossmath.drillsSolved(timedSolvedCount)}</span>
                  )}
                </>
              ) : isZen ? (
                <>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#476B55] dark:text-[#9FC4AD]">
                    <Feather className="h-3 w-3" />
                    {t.crossmath.zenStatus}
                  </span>
                  <span>
                    · {blankStats.filled}/{blankStats.total} {t.crossmath.filled}
                  </span>
                </>
              ) : (
                <>
                  {formatDuration(elapsedSec)} · {blankStats.filled}/{blankStats.total}{' '}
                  {t.crossmath.filled}
                </>
              )}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={onToggleArabicHelper}
            aria-label={showArabicHelper ? t.crossmath.helperOn : t.crossmath.pureGeez}
            title={showArabicHelper ? t.crossmath.pureGeez : t.crossmath.helperOn}
            className={`flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 text-xs font-bold transition-colors ${
              showArabicHelper
                ? 'border-[#C6A77A] bg-[#F5ECDE] text-[#5C4631] dark:border-[#9E8058] dark:bg-[#2F271E] dark:text-[#E5D3B8]'
                : 'border-[#E2DDD2] bg-[#FAF8F4] text-[#4E463D] hover:bg-[#EFEAE1] dark:border-[#27312C] dark:bg-[#171E1B] dark:text-[#BDC6C0]'
            }`}
          >
            {showArabicHelper ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            <span className="hidden sm:inline">
              {showArabicHelper ? t.crossmath.helperOn : t.crossmath.pureGeez}
            </span>
          </button>

          {!isZen && (
            <button
              type="button"
              onClick={() => {
                soundEngine.tap();
                setIsPaused((p) => !p);
              }}
              disabled={Boolean(victoryData || isGameOver || isTimeUp)}
              aria-label={isPaused ? t.crossmath.resume : t.crossmath.pause}
              title={`${isPaused ? t.crossmath.resume : t.crossmath.pause} (P)`}
              className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border transition-colors disabled:opacity-40 ${
                isPaused
                  ? 'border-[#63422A] bg-[#63422A] text-[#FAF6F0] dark:border-[#9E714C] dark:bg-[#9E714C]'
                  : 'border-[#E2DDD2] bg-[#FAF8F4] text-[#4E463D] hover:bg-[#EFEAE1] dark:border-[#27312C] dark:bg-[#171E1B] dark:text-[#BDC6C0]'
              }`}
            >
              {isPaused ? <Play className="h-4 w-4 fill-current" /> : <Pause className="h-4 w-4" />}
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowGuideDrawer(true)}
            aria-label={t.crossmath.openGuide}
            title={t.crossmath.openGuide}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[#E2E6DF] bg-white text-[#3E4A43] transition-colors hover:bg-[#F1F4EF] dark:border-[#24332E] dark:bg-[#141D1A] dark:text-[#B8C7BF]"
          >
            <BookOpen className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? t.crossmath.muteSound : t.crossmath.unmuteSound}
            title={`${soundEnabled ? t.crossmath.muteSound : t.crossmath.unmuteSound} (M)`}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[#E2E6DF] bg-white text-[#3E4A43] transition-colors hover:bg-[#F1F4EF] dark:border-[#24332E] dark:bg-[#141D1A] dark:text-[#B8C7BF]"
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* One-time compact tutorial tip on first play */}
      {!hasSeenTutorial &&
        !victoryData &&
        !isGameOver &&
        !isTimeUp &&
        !hintBanner &&
        !checkFeedback && (
          <div className="animate-pop-in absolute left-1/2 top-14 z-30 flex w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2 items-center justify-between gap-3 rounded-2xl border border-[#CBB496]/60 bg-[#FAF6F0]/95 px-3.5 py-2.5 text-xs shadow-md backdrop-blur-sm dark:border-[#6A5A49] dark:bg-[#24201B]/95 sm:text-sm">
            <div className="min-w-0">
              <p
                className={`font-bold text-[#463628] dark:text-[#EFE4D3] ${
                  language === 'am' ? 'font-geez' : 'font-display'
                }`}
              >
                {t.crossmath.tutorialTitle}
              </p>
              <p className="mt-0.5 text-[11px] leading-snug text-[#635345] dark:text-[#CFC3B2] sm:text-xs">
                {t.crossmath.tutorialBody}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onDismissTutorial?.()}
              className="shrink-0 cursor-pointer rounded-xl bg-[#63422A] px-3 py-1.5 text-xs font-bold text-[#FAF6F0] transition-colors hover:bg-[#503421] dark:bg-[#9E714C] dark:hover:bg-[#B08059]"
            >
              {t.crossmath.gotIt}
            </button>
          </div>
        )}

      {/* Non-shifting Hint / Feedback Banner */}
      {(hintBanner || checkFeedback) && (
        <div
          className={`animate-pop-in absolute left-1/2 top-14 z-30 flex w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2 items-start justify-between gap-2 rounded-2xl border px-3.5 py-2 text-xs shadow-md sm:text-sm ${
            checkFeedback
              ? 'border-[#D1B78B] bg-[#F7F0E2]/95 text-[#4A3B28] backdrop-blur-sm dark:border-[#786342] dark:bg-[#29231A]/95 dark:text-[#EADCC4]'
              : 'border-[#CBB496]/60 bg-[#F5EFE6]/95 text-[#463628] backdrop-blur-sm dark:border-[#6A5A49] dark:bg-[#24201B]/95 dark:text-[#EFE4D3]'
          }`}
        >
          <p className="font-geez font-medium leading-snug">
            {checkFeedback ?? hintBanner?.message}
          </p>
          <button
            type="button"
            onClick={() => {
              setHintBanner(null);
              setCheckFeedback(null);
            }}
            aria-label={t.crossmath.dismissMessage}
            className="shrink-0 cursor-pointer rounded-lg p-0.5 opacity-70 hover:opacity-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Main Playable Area — Always Stacked: Board, Number Bank, Bottom Bar (Actions + Lifeline) */}
      <div className="flex min-h-0 flex-1 flex-col items-center justify-between gap-2 overflow-hidden sm:gap-2.5">
        {/* Flexible Centered Square Board Container */}
        <div
          className="flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden"
          style={{ containerType: 'size' }}
        >
          <div
            className="relative aspect-square overflow-hidden rounded-none bg-white shadow-[0_8px_28px_rgba(62,38,18,0.16)] dark:bg-[#141D1A] dark:shadow-none"
            style={{
              width: 'min(100cqw, 100cqh)',
              height: 'min(100cqw, 100cqh)',
            }}
          >
            <table
              className={`h-full w-full table-fixed border-collapse select-none transition-opacity duration-150 [&_td:first-child]:border-l-0 [&_td:last-child]:border-r-0 [&_tr:first-child_td]:border-t-0 [&_tr:last-child_td]:border-b-0 ${
                isPaused ? 'opacity-0 pointer-events-none' : 'opacity-100'
              }`}
              role="grid"
              aria-label="Ge'ez crossmath puzzle table"
            >
              <tbody>
                {puzzle.grid.map((row, rIdx) => (
                  <tr key={rIdx} style={{ height: `${100 / puzzle.rows}%` }}>
                    {row.map((cell, cIdx) => {
                      const key = `${rIdx},${cIdx}`;

                      if (cell.kind === 'empty') {
                        return (
                          <td
                            key={key}
                            className="border-0 bg-white p-0 dark:bg-[#141D1A]"
                            aria-hidden="true"
                          />
                        );
                      }

                      if (cell.kind === 'operator') {
                        const eqStatus = cell.op === '=' ? equalsStatusMap.get(key) : undefined;
                        const inActiveEq = activeEquationKeys.has(key);
                        return (
                          <td
                            key={key}
                            className={`relative border border-[#C4CCC0] p-0 text-center align-middle font-display font-bold transition-colors dark:border-[#2B3D36] ${
                              isCompactGrid ? 'text-3xl sm:text-4xl' : 'text-xl sm:text-3xl'
                            } ${
                              eqStatus === 'correct'
                                ? inActiveEq
                                  ? 'bg-[#E2ECE5] text-[#355A44] ring-2 ring-inset ring-[#63422A]/35 dark:bg-[#223329] dark:text-[#9FC4AD] dark:ring-[#DFC8A9]/35'
                                  : 'bg-[#E2ECE5] text-[#355A44] dark:bg-[#223329] dark:text-[#9FC4AD]'
                                : eqStatus === 'wrong'
                                ? inActiveEq
                                  ? 'bg-[#F2E2DF] text-[#8A4A43] ring-2 ring-inset ring-[#63422A]/35 dark:bg-[#382321] dark:text-[#DFA39B] dark:ring-[#DFC8A9]/35'
                                  : 'bg-[#F2E2DF] text-[#8A4A43] dark:bg-[#382321] dark:text-[#DFA39B]'
                                : inActiveEq
                                ? 'bg-[#EFE3CE] text-[#4C3B2B] ring-1 ring-inset ring-[#C2A47D]/45 dark:bg-[#312920] dark:text-[#EDE0CA] dark:ring-[#A88E6C]/45'
                                : cell.op === '='
                                ? 'bg-[#F4F2ED] text-[#5B564F] dark:bg-[#1A211E] dark:text-[#9FA9A2]'
                                : 'bg-[#F8F4EC] text-[#8A6A46] dark:bg-[#211E19] dark:text-[#CFB086]'
                            }`}
                          >
                            <div className="relative flex h-full w-full items-center justify-center leading-none">
                              <span>{cell.op === '-' ? '−' : cell.op}</span>
                              {eqStatus === 'correct' && (
                                <Check
                                  className="absolute right-0.5 top-0.5 h-2.5 w-2.5 text-[#49755A] dark:text-[#9FC4AD] sm:h-3 sm:w-3"
                                  strokeWidth={3}
                                  aria-label="Equation solved"
                                />
                              )}
                              {eqStatus === 'wrong' && (
                                <AlertCircle
                                  className="absolute right-0.5 top-0.5 h-2.5 w-2.5 text-[#9C574F] dark:text-[#DFA39B] sm:h-3 sm:w-3"
                                  strokeWidth={2.8}
                                  aria-label="Equation incorrect"
                                />
                              )}
                            </div>
                          </td>
                        );
                      }

                      // Number cell
                      const placedTile = cell.placedTileId ? bankMap.get(cell.placedTileId) : null;
                      const displayNum = cell.isGiven ? cell.solution : placedTile?.value ?? null;
                      const isSelected = selectedCellKey === key;
                      const isDragTarget = dragOverKey === key && !cell.isGiven;
                      const status = autoCheckEquations ? evalResult.cellStatusMap.get(key) : 'neutral';
                      const isShaking = shakingKeys.has(key);
                      const isSnapping = snappingKey === key;
                      const isHinted = hintBanner?.cellKey === key;

                      const geezText = displayNum !== null ? toGeez(displayNum) : '';
                      const textSize =
                        geezText.length >= 4
                          ? isCompactGrid
                            ? 'text-base sm:text-xl'
                            : 'text-xs sm:text-base'
                          : geezText.length === 3
                          ? isCompactGrid
                            ? 'text-xl sm:text-2xl'
                            : 'text-sm sm:text-lg'
                          : isCompactGrid
                          ? 'text-2xl sm:text-4xl'
                          : 'text-lg sm:text-2xl';

                      return (
                        <td
                          key={key}
                          role="gridcell"
                          tabIndex={cell.isGiven ? -1 : 0}
                          aria-disabled={cell.isGiven || undefined}
                          aria-selected={!cell.isGiven ? isSelected : undefined}
                          onClick={() => handleCellClick(rIdx, cIdx)}
                          onKeyDown={(e) => {
                            if (cell.isGiven) return;
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleCellClick(rIdx, cIdx);
                            } else if (e.key === 'Backspace' || e.key === 'Delete') {
                              e.preventDefault();
                              removeTileFromCell(rIdx, cIdx);
                            }
                          }}
                          onDragOver={(e) => {
                            if (!cell.isGiven) {
                              e.preventDefault();
                              setDragOverKey(key);
                            }
                          }}
                          onDragLeave={() => {
                            if (dragOverKey === key) setDragOverKey(null);
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            setDragOverKey(null);
                            const id = e.dataTransfer.getData('text/plain') || draggingTileId;
                            if (id && !cell.isGiven) {
                              placeTileInCell(id, rIdx, cIdx);
                            }
                          }}
                          aria-label={
                            cell.isGiven
                              ? t.crossmath.givenNumber(displayNum ?? 0)
                              : displayNum !== null
                              ? t.crossmath.placedNumber(displayNum)
                              : t.crossmath.emptyCell
                          }
                          className={`relative border border-[#C9C4B8] p-0 text-center align-middle transition-colors select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#63422A] dark:border-[#2C3631] ${
                            cell.isGiven
                              ? activeEquationKeys.has(key)
                                ? 'cursor-default bg-[#EFE4D1] text-[#2B2620] ring-1 ring-inset ring-[#C2A47D]/45 dark:bg-[#2E271F] dark:text-[#EDE3D2] dark:ring-[#A88E6C]/40'
                                : 'cursor-default bg-[#ECEAE4] text-[#2B2620] dark:bg-[#1E2622] dark:text-[#E8E6E0]'
                              : isSelected || isDragTarget || isHinted
                              ? 'cursor-pointer bg-[#F8EED8] text-[#2E2419] ring-[2.5px] ring-inset ring-[#63422A] dark:bg-[#3B3022] dark:text-[#F6ECDB] dark:ring-[#DFC8A9]'
                              : status === 'wrong' && displayNum !== null
                              ? 'cursor-pointer bg-[#F7ECEA] text-[#733A34] ring-2 ring-inset ring-[#B8746B] dark:bg-[#382321] dark:text-[#ECC7C2] dark:ring-[#B8746B]'
                              : status === 'correct' && displayNum !== null
                              ? 'cursor-pointer bg-[#EAF2EC] text-[#2E4D3A] ring-2 ring-inset ring-[#6F997F] dark:bg-[#213328] dark:text-[#C5DFCE] dark:ring-[#6F997F]'
                              : displayNum !== null
                              ? activeEquationKeys.has(key)
                                ? 'cursor-pointer bg-[#F2E5CF] text-[#4C3B2B] ring-1 ring-inset ring-[#C2A47D]/45 hover:bg-[#EBDBBE] dark:bg-[#332A20] dark:text-[#EDE0CA] dark:ring-[#A88E6C]/45 dark:hover:bg-[#3C3226]'
                                : 'cursor-pointer bg-[#F5EFE6] text-[#463628] hover:bg-[#ECE3D6] dark:bg-[#26211B] dark:text-[#E6D9C7] dark:hover:bg-[#2F2820]'
                              : activeEquationKeys.has(key)
                              ? 'cursor-pointer bg-[#F5ECDB] ring-1 ring-inset ring-[#C8B08F]/45 hover:bg-[#EFE2CB] dark:bg-[#2A241C] dark:hover:bg-[#332B21] dark:ring-[#A88E6C]/40'
                              : 'cursor-pointer bg-[#FCFBF8] hover:bg-[#F5EFE6]/80 dark:bg-[#141A17] dark:hover:bg-[#211E19]'
                          }`}
                        >
                          <div
                            className={`flex h-full w-full flex-col items-center justify-center leading-none ${
                              isShaking ? 'animate-shake' : ''
                            } ${isSnapping ? 'animate-snap' : ''}`}
                          >
                            {displayNum !== null ? (
                              <>
                                <span className={`font-geez font-bold leading-none ${textSize}`}>
                                  {geezText}
                                </span>
                                {showArabicHelper && (
                                  <span className="mt-0.5 text-[10px] font-semibold leading-none opacity-65 tabular-nums sm:text-xs">
                                    {displayNum}
                                  </span>
                                )}
                              </>
                            ) : (
                              !cell.isGiven &&
                              (cellNotes[key] && cellNotes[key].length > 0 ? (
                                <div className="grid h-full w-full grid-cols-2 grid-rows-2 place-items-center p-0.5 text-[9px] font-bold leading-none text-[#63422A] dark:text-[#DFC8A9] sm:text-[11px]">
                                  {cellNotes[key].map((nv) => (
                                    <span key={nv} className="flex flex-col items-center leading-none">
                                      <span className="font-geez">{toGeez(nv)}</span>
                                      {showArabicHelper && (
                                        <span className="text-[7px] opacity-65 tabular-nums">
                                          {nv}
                                        </span>
                                      )}
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-sm font-bold text-[#9A9286] dark:text-[#4F635B] sm:text-base">
                                  ?
                                </span>
                              ))
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Paused Overlay — hides the board while paused */}
            {isPaused && !victoryData && !isGameOver && !isTimeUp && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 border border-[#DCE2DA] bg-[#FAF6EE] p-6 text-center dark:border-[#24332E] dark:bg-[#141D1A]">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#63422A] text-[#FAF6F0] dark:bg-[#9E714C]">
                  <Pause className="h-6 w-6" />
                </span>
                <p
                  className={`text-xl font-extrabold text-[#2B2620] dark:text-[#EAE7E1] ${
                    language === 'am' ? 'font-geez' : 'font-display'
                  }`}
                >
                  {t.crossmath.pausedTitle}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.tap();
                    setIsPaused(false);
                  }}
                  className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-2xl bg-[#63422A] px-6 py-2.5 text-sm font-bold text-[#FAF6F0] transition-colors hover:bg-[#503421] dark:bg-[#9E714C] dark:hover:bg-[#B08059]"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>{t.crossmath.resume}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Dock: Ge'ez Number Bank directly below table, then Actions + Lifeline row */}
        <div className="flex w-full max-w-[560px] shrink-0 flex-col gap-2">
          {/* Ge'ez Number Bank */}
          <div className="w-full rounded-2xl border border-[#E2E6DF] bg-white p-2.5 dark:border-[#22302B] dark:bg-[#141D1A] sm:rounded-3xl sm:p-3">
            <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px] text-[#5A6760] dark:text-[#9AA9A1] sm:text-xs">
              <div className="flex min-w-0 items-center gap-2">
                <span className="font-semibold">{t.crossmath.numberBank}</span>
                <span className="hidden truncate sm:inline">
                  {notesMode
                    ? t.crossmath.notesActiveHint
                    : selectedTileId
                    ? t.crossmath.tapEmpty
                    : selectedCellKey
                    ? t.crossmath.tapNumber
                    : t.crossmath.tapOrDrag}
                </span>
              </div>
              <button
                type="button"
                aria-pressed={notesMode}
                title={`${t.crossmath.notes} (N)`}
                onClick={() => {
                  soundEngine.tap();
                  setNotesMode((prev) => !prev);
                }}
                className={`inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-lg border px-2 text-[11px] font-bold transition-colors ${
                  notesMode
                    ? 'border-[#63422A] bg-[#63422A] text-[#FAF6F0] dark:border-[#9E714C] dark:bg-[#9E714C]'
                    : 'border-[#DDD7CB] bg-[#F7F4EE] text-[#4E463D] hover:bg-[#EFE8DC] dark:border-[#2C3631] dark:bg-[#1D2521] dark:text-[#B5BFB8]'
                }`}
              >
                <Pencil className="h-3 w-3" />
                <span>{t.crossmath.notes}</span>
              </button>
            </div>

            <div className="grid max-h-[26dvh] grid-cols-4 gap-1.5 overflow-y-auto sm:grid-cols-5 sm:gap-2">
              {unusedBankTiles.map((tile) => {
                const isUsed = tile.usedAtKey !== null;
                const isSelected = selectedTileId === tile.id;
                return (
                  <button
                    key={tile.id}
                    type="button"
                    disabled={isUsed || isPaused}
                    draggable={!isUsed && !isPaused}
                    onDragStart={(e) => {
                      setDraggingTileId(tile.id);
                      e.dataTransfer.setData('text/plain', tile.id);
                      e.dataTransfer.effectAllowed = 'move';
                    }}
                    onDragEnd={() => {
                      setDraggingTileId(null);
                      setDragOverKey(null);
                    }}
                    onClick={() => handleBankTileClick(tile)}
                    className={`flex h-10 cursor-pointer flex-col items-center justify-center rounded-xl border transition-all active:scale-95 sm:h-11 sm:rounded-2xl ${
                      isUsed
                        ? 'cursor-default border-[#EAEEE8] bg-[#F5F7F4] opacity-25 dark:border-[#1E2A26] dark:bg-[#101815]'
                        : isSelected
                        ? 'border-2 border-[#A6875B] bg-[#DFC89F] text-[#2F2418] shadow-sm'
                        : 'border-[#DDD7CB] bg-[#F7F4EE] text-[#2B2620] hover:border-[#9E8266] hover:bg-[#EFE8DC] dark:border-[#2C3631] dark:bg-[#1D2521] dark:text-[#EAE7E1] dark:hover:border-[#A88E6C] dark:hover:bg-[#2A241C]'
                    }`}
                  >
                    <span className="font-geez text-lg font-bold leading-none sm:text-xl">
                      {toGeez(tile.value)}
                    </span>
                    {showArabicHelper && !isUsed && (
                      <span className="mt-0.5 text-[9px] font-semibold leading-none opacity-70 tabular-nums sm:text-[10px]">
                        {tile.value}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom Bar: Action Buttons (Undo, Erase, Clear) + Lifeline + (Clue, Hint, Check) */}
          <div className="flex w-full items-center justify-between gap-1.5 pb-0.5">
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={handleUndo}
                disabled={history.length === 0 || isPaused}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#E2E6DF] bg-white text-[#3E4A43] transition-colors hover:bg-[#F1F4EF] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#24332E] dark:bg-[#141D1A] dark:text-[#B8C7BF] sm:h-10 sm:w-10"
                title={`${t.crossmath.undo} (Z)`}
                aria-label={t.crossmath.undo}
              >
                <Undo2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleEraseSelected}
                disabled={!selectedCellKey || isPaused}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#E2E6DF] bg-white text-[#3E4A43] transition-colors hover:bg-[#F1F4EF] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#24332E] dark:bg-[#141D1A] dark:text-[#B8C7BF] sm:h-10 sm:w-10"
                title={t.crossmath.erase}
                aria-label={t.crossmath.erase}
              >
                <Eraser className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleClearAll}
                disabled={(blankStats.filled === 0 && Object.keys(cellNotes).length === 0) || isPaused}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#E2E6DF] bg-white text-[#3E4A43] transition-colors hover:bg-[#F1F4EF] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#24332E] dark:bg-[#141D1A] dark:text-[#B8C7BF] sm:h-10 sm:w-10"
                title={t.crossmath.clearPlacedTiles}
                aria-label={t.crossmath.clearPlacedTiles}
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>

            {/* Three Allowed Mistakes — Hearts Indicator (or calm note in Zen Mode) */}
            {isZen ? (
              <div
                className="inline-flex min-w-0 items-center justify-center gap-1 rounded-xl px-1.5 py-1 text-xs font-semibold text-[#476B55] dark:text-[#9FC4AD]"
                title={t.crossmath.zenNoLimits}
              >
                <Feather className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className={`hidden truncate sm:inline ${language === 'am' ? 'font-geez' : ''}`}>
                  {t.crossmath.zenNoLimits}
                </span>
              </div>
            ) : (
              <div
                className="inline-flex shrink-0 items-center justify-center gap-1 sm:gap-1.5"
                role="status"
                aria-label={t.crossmath.heartsLabel(remainingHearts, MAX_MISTAKES)}
              >
                {Array.from({ length: MAX_MISTAKES }).map((_, idx) => {
                  const active = idx < remainingHearts;
                  return (
                    <Heart
                      key={idx}
                      className={`h-4 w-4 transition-all duration-200 sm:h-5 sm:w-5 ${
                        active
                          ? 'scale-100 fill-[#63422A] text-[#63422A] dark:fill-[#D4A77E] dark:text-[#D4A77E]'
                          : 'scale-90 fill-transparent text-[#BEB4A6] dark:text-[#3E4842]'
                      }`}
                      strokeWidth={2.2}
                      aria-hidden="true"
                    />
                  );
                })}
              </div>
            )}

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => handleSmartHint('clue')}
                disabled={isPaused}
                title={`${t.crossmath.clue} (H)`}
                aria-label={t.crossmath.clue}
                className="flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-[#E2DDD2] bg-[#FAF8F4] px-2 text-xs font-semibold text-[#4E463D] transition-colors hover:bg-[#EFEAE1] disabled:opacity-40 dark:border-[#27312C] dark:bg-[#171E1B] dark:text-[#BDC6C0] sm:h-10 sm:px-2.5"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-md bg-[#63422A] text-[#FAF6F0] dark:bg-[#9E714C]">
                  <Sparkles className="h-3 w-3" />
                </span>
                <span className="hidden sm:inline">{t.crossmath.clue}</span>
              </button>
              {!isUnrecorded && (
                <button
                  type="button"
                  onClick={() => handleSmartHint('reveal')}
                  disabled={isPaused}
                  aria-label={t.crossmath.bonusHints}
                  className="flex h-9 cursor-pointer items-center gap-1 rounded-xl bg-[#D8C094] px-2 text-xs font-bold text-[#352A1D] transition-colors hover:bg-[#CEB280] active:scale-[0.97] disabled:opacity-40 sm:h-10 sm:px-2.5"
                >
                  <Lightbulb className="h-3.5 w-3.5" />
                  <span className="tabular-nums">{hintsRemaining}</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleManualCheck}
                disabled={isPaused}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-[#63422A] text-xs font-bold text-[#FAF6F0] transition-colors hover:bg-[#503421] active:scale-[0.97] disabled:opacity-40 dark:bg-[#9E714C] dark:hover:bg-[#B08059] sm:h-10 sm:w-10"
                title={`${t.crossmath.check} (C)`}
                aria-label={t.crossmath.check}
              >
                <Check className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Ge'ez Numeral Guide Drawer */}
      {showGuideDrawer && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setShowGuideDrawer(false)}
        >
          <div
            className="animate-sheet max-h-[82vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-6 dark:bg-[#141D1A] sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#131A16] dark:text-[#F1F5F2]">
                {t.crossmath.guideTitle}
              </h2>
              <button
                type="button"
                onClick={() => setShowGuideDrawer(false)}
                aria-label={t.crossmath.closeGuide}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl hover:bg-black/5 dark:hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mb-4 text-xs text-[#5A6760] dark:text-[#9AA9A1]">
              {t.crossmath.guideIntro} <span className="font-geez font-bold">፳፬</span> =
              20 + 4 = 24, <span className="font-geez font-bold">፻፲፭</span> = 100 + 10 + 5 = 115.
            </p>
            <div className="space-y-4">
              <div>
                <h3 className="mb-2 text-xs font-bold text-[#63422A] dark:text-[#DFC8A9]">
                  {t.crossmath.onesLabel}
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  {GEEZ_ONES_CHART.map((item) => (
                    <div
                      key={item.value}
                      className="flex items-center justify-between rounded-xl border border-[#E6E0D6] px-3 py-2 dark:border-[#27312C]"
                    >
                      <span className="font-geez text-lg font-bold">{item.geez}</span>
                      <span className="text-xs font-semibold tabular-nums text-[#6A6258] dark:text-[#9CA69F]">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="mb-2 text-xs font-bold text-[#8A6A46] dark:text-[#CFB086]">
                  {t.crossmath.tensAndHundred}
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  {GEEZ_TENS_CHART.map((item) => (
                    <div
                      key={item.value}
                      className="flex items-center justify-between rounded-xl border border-[#E6E0D6] px-3 py-2 dark:border-[#27312C]"
                    >
                      <span className="font-geez text-lg font-bold">{item.geez}</span>
                      <span className="text-xs font-semibold tabular-nums text-[#6A6258] dark:text-[#9CA69F]">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex items-center justify-between rounded-xl border border-[#CBB496]/50 bg-[#F5EFE6] px-3 py-2 dark:border-[#6A5A49] dark:bg-[#29231B]">
                  <span className="font-geez text-lg font-bold">፻</span>
                  <span className="text-xs font-bold tabular-nums">{t.crossmath.hundredUnit}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Crossmath Victory Modal */}
      {victoryData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <EthiopianConfetti />
          <div className="animate-pop-in relative z-[65] w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl dark:bg-[#141D1A]">
            <div className="relative h-44 w-full overflow-hidden">
              <SiteImage site={site} className="h-full w-full" />
              <div
                className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent"
                aria-hidden="true"
              />
              {/* Sound toggle inside victory screen */}
              <button
                type="button"
                onClick={onToggleSound}
                aria-label={soundEnabled ? t.crossmath.muteSound : t.crossmath.unmuteSound}
                title={soundEnabled ? t.crossmath.muteSound : t.crossmath.unmuteSound}
                className="absolute right-3 top-3 flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[#F5E6CC]/30 bg-black/45 text-[#F5E6CC] backdrop-blur-sm transition-colors hover:bg-black/65"
              >
                {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              </button>
              <div className="absolute bottom-4 left-5 right-5 text-white">
                <h2
                  className={`text-2xl font-extrabold leading-tight ${
                    language === 'am' ? 'font-geez' : 'font-display'
                  }`}
                >
                  {t.crossmath.victoryKicker}
                </h2>
                <p className="mt-0.5 text-xs font-semibold text-[#E8D5B7]">
                  {isTimed
                    ? t.crossmath.drillLevel(timedLevel, t.difficulty[puzzle.difficulty])
                    : isZen
                    ? t.crossmath.zenTitle
                    : isJourney
                    ? siteText.name
                    : puzzle.mode === 'daily'
                    ? t.crossmath.dailyChallenge
                    : t.crossmath.modeTitle(t.difficulty[puzzle.difficulty])}
                </p>
                {isJourney && (
                  <div className="mt-1.5 flex items-center gap-0.5">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`h-4 w-4 ${
                          s <= Math.max(1, 3 - victoryData.mistakes)
                            ? 'fill-[#E8C170] text-[#E8C170]'
                            : 'fill-transparent text-white/40'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
              <div
                className="tibeb-hairline absolute bottom-0 inset-x-0 opacity-85"
                aria-hidden="true"
              />
            </div>

            <div className="space-y-5 p-6">
              {!isZen && (
                <div className="grid grid-cols-3 divide-x divide-[#E8E2D7] rounded-2xl border border-[#E6E0D6] bg-[#F7F4EE] py-3 text-center dark:divide-[#27312C] dark:border-[#27312C] dark:bg-[#1B231F]">
                  <div>
                    <p className="text-[11px] font-medium text-[#6A6258] dark:text-[#9CA69F]">
                      {t.crossmath.score}
                    </p>
                    <p className="font-display text-xl font-extrabold text-[#63422A] tabular-nums dark:text-[#DFC8A9]">
                      {victoryData.score}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium text-[#6A6258] dark:text-[#9CA69F]">
                      {t.crossmath.time}
                    </p>
                    <p className="font-display text-xl font-extrabold text-[#2B2620] tabular-nums dark:text-[#EAE7E1]">
                      {formatDuration(victoryData.durationSec)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium text-[#6A6258] dark:text-[#9CA69F]">
                      {isTimed ? t.crossmath.timeLeft : t.crossmath.bonusHints}
                    </p>
                    <p className="font-display text-xl font-extrabold text-[#9A7A4E] tabular-nums dark:text-[#CFB086]">
                      {isTimed
                        ? formatDuration(Math.max(0, TIMED_PRACTICE_SEC - victoryData.durationSec))
                        : `+${puzzle.mode === 'daily' ? 2 : 1}`}
                    </p>
                  </div>
                </div>
              )}

              {victoryData.wasPureGeez && (
                <div className="flex items-center justify-center gap-1.5 rounded-xl border border-[#CBB496]/55 bg-[#F5EFE6] px-3 py-2 text-xs font-bold text-[#6B513B] dark:border-[#6A5A49] dark:bg-[#29231B] dark:text-[#DFC8A9]">
                  <Sparkles className="h-3.5 w-3.5 text-[#9A7A4E] dark:text-[#CFB086]" />
                  <span className={language === 'am' ? 'font-geez' : undefined}>
                    {t.crossmath.pureGeezBonus}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between gap-2 text-xs text-[#62594F] dark:text-[#A6B0A9]">
                <div className="flex items-center gap-2">
                  {isTimed ? (
                    <Timer className="h-4 w-4 shrink-0 text-[#9A7A4E] dark:text-[#CFB086]" />
                  ) : isZen ? (
                    <Feather className="h-4 w-4 shrink-0 text-[#5C806A] dark:text-[#9FC4AD]" />
                  ) : (
                    <Trophy className="h-4 w-4 shrink-0 text-[#9A7A4E] dark:text-[#CFB086]" />
                  )}
                  <span>
                    {isTimed
                      ? `${t.crossmath.timedVictoryNote} · ${t.crossmath.drillsSolved(timedSolvedCount)}`
                      : isZen
                      ? t.crossmath.zenVictoryNote
                      : isJourney
                      ? t.crossmath.journeyVictoryNote
                      : t.crossmath.recordedNote}
                  </span>
                </div>
                {shareToast && (
                  <span className="shrink-0 font-bold text-[#63422A] dark:text-[#DFC8A9]">
                    {shareToast}
                  </span>
                )}
              </div>

              <div className="space-y-2.5">
                <div className={puzzle.mode !== 'daily' && puzzle.seed ? 'grid grid-cols-2 gap-2' : ''}>
                  <button
                    type="button"
                    onClick={handleShareCard}
                    disabled={isSharingCard}
                    className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[#CBB496]/60 bg-[#F5EFE6] px-3 py-2.5 text-sm font-bold text-[#463628] transition-colors hover:bg-[#ECE3D6] disabled:opacity-60 dark:border-[#6A5A49] dark:bg-[#29231B] dark:text-[#DFC8A9] dark:hover:bg-[#332B21]"
                  >
                    <Share2 className="h-4 w-4 shrink-0" />
                    <span className="truncate">{t.crossmath.shareCard}</span>
                  </button>
                  {puzzle.mode !== 'daily' && puzzle.seed !== undefined && (
                    <button
                      type="button"
                      onClick={() => {
                        const opsParam = encodeURIComponent((puzzle.operators ?? ['+', '-', '×', '÷']).join(','));
                        const url = `${window.location.origin}${window.location.pathname}?challenge=${puzzle.difficulty}:${opsParam}:${puzzle.seed}`;
                        if (navigator.clipboard?.writeText) {
                          navigator.clipboard.writeText(url).then(
                            () => {
                              setShareToast(t.crossmath.linkCopied);
                              scheduleTimeout(() => setShareToast(null), 2600);
                            },
                            () => {
                              setShareToast(t.crossmath.linkCopied);
                              scheduleTimeout(() => setShareToast(null), 2600);
                            }
                          );
                        } else {
                          setShareToast(t.crossmath.linkCopied);
                          scheduleTimeout(() => setShareToast(null), 2600);
                        }
                      }}
                      className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[#CBB496]/60 bg-white px-3 py-2.5 text-sm font-bold text-[#463628] transition-colors hover:bg-[#F5EFE6] dark:border-[#6A5A49] dark:bg-[#1D2521] dark:text-[#DFC8A9] dark:hover:bg-[#29231B]"
                    >
                      <Link2 className="h-4 w-4 shrink-0" />
                      <span className="truncate">{t.crossmath.challengeFriend}</span>
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onNewPuzzle}
                  className="flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#63422A] px-5 py-3 text-sm font-bold text-[#FAF6F0] transition-all hover:bg-[#503421] active:scale-[0.98] dark:bg-[#9E714C] dark:hover:bg-[#B08059]"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>
                    {isTimed
                      ? t.crossmath.nextDrill
                      : isJourney
                      ? hasNextJourneyStage
                        ? t.journey.nextLandmark
                        : t.journey.title
                      : t.crossmath.newCrossmath}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onExit}
                  className="min-h-[44px] w-full cursor-pointer rounded-xl border border-[#DDD7CB] bg-white px-3 py-2 text-xs font-bold text-[#2B2620] transition-colors hover:bg-[#F5F2EC] dark:border-[#2C3631] dark:bg-[#1D2521] dark:text-[#EAE7E1]"
                >
                  {isJourney ? t.journey.title : t.crossmath.homeDashboard}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Out of Hearts Modal */}
      {isGameOver && !victoryData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm">
          <div className="animate-pop-in w-full max-w-sm rounded-3xl bg-[#FAF8F4] p-6 text-center shadow-2xl dark:bg-[#171E1B]">
            <div className="mb-3 flex items-center justify-center gap-2">
              {Array.from({ length: MAX_MISTAKES }).map((_, idx) => (
                <Heart
                  key={idx}
                  className="h-8 w-8 text-[#C9C1B6] dark:text-[#3E4842]"
                  strokeWidth={2}
                />
              ))}
            </div>
            <h2
              className={`text-2xl font-extrabold text-[#2B2620] dark:text-[#EAE7E1] ${
                language === 'am' ? 'font-geez' : 'font-display'
              }`}
            >
              {t.crossmath.outOfHeartsTitle}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#6A6258] dark:text-[#9CA69F] sm:text-sm">
              {t.crossmath.outOfHeartsDesc}
            </p>
            <div className="mt-5 space-y-2">
              <button
                type="button"
                onClick={handleRetryPuzzle}
                className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#63422A] px-5 py-3 text-sm font-bold text-[#FAF6F0] transition-colors hover:bg-[#503421] dark:bg-[#9E714C] dark:hover:bg-[#B08059]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{t.crossmath.tryAgain}</span>
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onNewPuzzle}
                  className="min-h-[44px] cursor-pointer rounded-xl border border-[#DDD7CB] bg-white px-3 py-2 text-xs font-bold text-[#2B2620] transition-colors hover:bg-[#F5F2EC] dark:border-[#2C3631] dark:bg-[#1D2521] dark:text-[#EAE7E1]"
                >
                  {t.crossmath.newCrossmath}
                </button>
                <button
                  type="button"
                  onClick={onExit}
                  className="min-h-[44px] cursor-pointer rounded-xl border border-[#DDD7CB] bg-white px-3 py-2 text-xs font-bold text-[#2B2620] transition-colors hover:bg-[#F5F2EC] dark:border-[#2C3631] dark:bg-[#1D2521] dark:text-[#EAE7E1]"
                >
                  {t.crossmath.homeDashboard}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Time's Up Modal (Timed Practice Mode) */}
      {isTimeUp && !victoryData && !isGameOver && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm">
          <div className="animate-pop-in w-full max-w-sm rounded-3xl bg-[#FAF8F4] p-6 text-center shadow-2xl dark:bg-[#171E1B]">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#63422A] text-[#FAF6F0] dark:bg-[#9E714C]">
              <Timer className="h-6 w-6" />
            </div>
            <h2
              className={`text-2xl font-extrabold text-[#2B2620] dark:text-[#EAE7E1] ${
                language === 'am' ? 'font-geez' : 'font-display'
              }`}
            >
              {t.crossmath.timesUpTitle}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#6A6258] dark:text-[#9CA69F] sm:text-sm">
              {t.crossmath.timesUpDesc}
            </p>
            {timedSolvedCount > 0 && (
              <p className="mt-2 text-xs font-bold text-[#63422A] dark:text-[#DFC8A9]">
                {t.crossmath.drillsSolved(timedSolvedCount)}
              </p>
            )}
            <div className="mt-5 space-y-2">
              <button
                type="button"
                onClick={onNewPuzzle}
                className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#63422A] px-5 py-3 text-sm font-bold text-[#FAF6F0] transition-colors hover:bg-[#503421] dark:bg-[#9E714C] dark:hover:bg-[#B08059]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{t.crossmath.nextDrill}</span>
              </button>
              <button
                type="button"
                onClick={onExit}
                className="min-h-[44px] w-full cursor-pointer rounded-xl border border-[#DDD7CB] bg-white px-3 py-2 text-xs font-bold text-[#2B2620] transition-colors hover:bg-[#F5F2EC] dark:border-[#2C3631] dark:bg-[#1D2521] dark:text-[#EAE7E1]"
              >
                {t.crossmath.homeDashboard}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
