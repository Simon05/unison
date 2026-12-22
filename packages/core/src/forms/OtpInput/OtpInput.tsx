import { Icon } from "@unison/icons";
import { AlertCircleIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { useEffect, useId, useLayoutEffect, useReducer, useRef, useState } from "react";
import type { ClipboardEvent, CSSProperties, FormEvent, KeyboardEvent, MouseEvent, PointerEvent, ReactNode } from "react";
import { formatNumber, useLocale, useWords, type Lang, type Words } from "../../locale/locale";
import "./OtpInput.css";

export type OtpStatus = "idle" | "verifying" | "error" | "success";
export type OtpSize = "sm" | "md" | "lg";

export interface OtpMessages {
  /** Accessible name of the field. "Verification code" */
  label: string;
  /** Length, read after the label. "6 digits", or "6 characters" when letters are allowed */
  count: (n: number, numeric: boolean) => string;
  /** Announced while the code is checked. "Checking the code" */
  verifying: string;
  /** Shown in place of the boxes and announced on success. "Verified" */
  success: string;
  /** Shown under the boxes and announced on error, unless `errorMessage` is set. "That code didn't work. Try again." */
  error: string;
  /** Question before the resend countdown or button. "Didn't get a code?" */
  resendQuestion: string;
  /** Countdown text; receives the formatted time. "Resend in 0:28" */
  resendIn: (time: string) => string;
  /** Resend button. "Resend code" */
  resend: string;
  /** Announced after the resend button is pressed. "A new code is on its way" */
  resent: string;
  /** Announced when the countdown ends. "You can resend the code now" */
  canResend: string;
}

export interface OtpInputProps {
  /** Number of boxes, 1 to 12. */
  length?: number;
  /** Dash between boxes: true puts it in the middle, a number puts it after that many boxes. */
  separator?: boolean | number;
  /** Digits only. Set to false to also accept letters, shown as capitals. */
  numeric?: boolean;
  /** Shows a dot instead of each character. */
  mask?: boolean;
  /** Box size. */
  size?: OtpSize;
  /** The code, when the parent controls it. */
  value?: string;
  /** Starting code, when the field keeps its own value. */
  defaultValue?: string;
  /** Called with the new code on every change, including the clearing after an error. */
  onChange?: (code: string) => void;
  /** Called when a person fills the last box, or changes a full code to another full one. Start checking here. */
  onComplete?: (code: string) => void;
  /** Where the check stands. The field is locked while verifying and after success. */
  status?: OtpStatus;
  /** Message shown while `status` is error. Falls back to `messages.error`. */
  errorMessage?: ReactNode;
  /** Empties the boxes shortly after an error so the person can type again. */
  clearOnError?: boolean;
  /** Called when the person asks for a new code. Setting it shows the resend line. */
  onResend?: () => void;
  /** Seconds before a new code can be asked for. 0 shows the button at once. */
  resendIn?: number;
  /** Where the boxes and the text lines sit in the available width. */
  align?: "start" | "center";
  /** Turns the field and the resend button off. */
  disabled?: boolean;
  /** Focuses the field on mount, without scrolling the page. */
  autoFocus?: boolean;
  /** Replaces any of the built-in texts. English and Arabic come from `LocaleProvider`. */
  messages?: Partial<OtpMessages>;
  /** Formats the seconds left in the countdown. Default is m:ss. */
  formatTime?: (seconds: number) => string;
  /** Form field name the code is submitted under. */
  name?: string;
  /** Extra class on the outer element. */
  className?: string;
}

function builtIn(words: Words, lang: Lang, locale: string): OtpMessages {
  return {
    label: words.code,
    count: (n, numeric) => {
      if (lang === "en") return `${n} ${numeric ? "digit" : "character"}${n === 1 ? "" : "s"}`;
      return `${formatNumber(n, locale)} ${numeric ? "أرقام" : "أحرف"}`;
    },
    verifying: words.codeChecking,
    success: words.codeVerified,
    error: words.codeWrong,
    resendQuestion: words.codeQuestion,
    resendIn: (time) => `${words.codeResendIn} ${time}`,
    resend: words.codeResend,
    resent: words.codeResent,
    canResend: words.codeCanResend,
  };
}

const minutesAndSeconds = (seconds: number, locale: string) =>
  `${formatNumber(Math.floor(seconds / 60), locale)}:${formatNumber(seconds % 60, locale, { minimumIntegerDigits: 2 })}`;

/* ---------- Reading what was typed ---------- */

/** First code point of each run of ten digits we understand: Latin, Arabic-Indic, Persian, full-width. */
const DIGIT_ZEROS = [0x30, 0x660, 0x6f0, 0xff10];

/** Keeps only the characters a code can hold, digits as 0-9 and letters as capitals. */
function readCode(text: string, numeric: boolean): string {
  let out = "";
  for (const char of text) {
    const point = char.charCodeAt(0);
    const zero = DIGIT_ZEROS.find((z) => point >= z && point < z + 10);
    if (zero !== undefined) out += point - zero;
    else if (!numeric && /^[a-z]$/i.test(char)) out += char.toUpperCase();
  }
  return out;
}

function boxCount(length: number): number {
  return Number.isFinite(length) ? Math.min(12, Math.max(1, Math.floor(length))) : 6;
}

/** How many boxes come before the dash; 0 when there is no dash. */
function dashPosition(separator: boolean | number, boxes: number): number {
  const after = separator === true ? Math.floor(boxes / 2) : Math.floor(Number(separator));
  return after > 0 && after < boxes ? after : 0;
}

/* ---------- Motion helpers ---------- */

/** A duration token in milliseconds. Built CSS may write 440ms as .44s, so the unit decides. */
function tokenMs(el: Element, name: string): number {
  const raw = getComputedStyle(el).getPropertyValue(name).trim();
  const amount = parseFloat(raw);
  if (!Number.isFinite(amount)) return 0;
  return raw.endsWith("ms") ? amount : amount * 1000;
}

const prefersStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Sideways swings of the error shake, in steps of space.1, one per fifth of the timeline. */
const SWINGS = [0, -1.5, 1.25, -0.75, 0.4, 0];

/* ---------- State ---------- */

interface Glyph {
  char: string;
  /** New for every character that arrives, so React mounts it afresh and its entrance plays once. */
  id: number;
  /** Place in the group that arrived together; null for characters that must not play an entrance. */
  rank: number | null;
}

/** After an error the code first stays readable (hold), then the characters leave, then the code is emptied. */
type Wipe = "none" | "hold" | "leaving";

interface FieldState {
  /** The code this field last asked for. The shown code follows it unless a controlling parent decides otherwise. */
  draft: string;
  cursor: number;
  /** The code and status the rest of this state was worked out for. */
  shown: string;
  status: OtpStatus;
  glyphs: Glyph[];
  lastId: number;
  /** Counts status changes, so an effect can tell a second error from the first. */
  turn: number;
  /** The person typed after the error, so the red look is over. */
  dismissed: boolean;
  wipe: Wipe;
  /** Goes up whenever the text field must be brought back in line, even if nothing visible changed. */
  revision: number;
}

type FieldAction =
  | { type: "reconcile"; code: string; status: OtpStatus; clearOnError: boolean }
  | { type: "edit"; code: string; cursor: number }
  | { type: "move"; cursor: number }
  | { type: "realign" }
  | { type: "leave" }
  | { type: "emptied" };

/** Matches the glyphs to a new code. Characters that were already there keep still, wherever they land. */
function nextGlyphs(state: FieldState, code: string): Pick<FieldState, "glyphs" | "lastId"> {
  const before = state.glyphs;
  let lastId = state.lastId;
  let rank = 0;
  const arrive = (char: string): Glyph => ({ char, id: ++lastId, rank: rank++ });

  if (code.length >= before.length) {
    const glyphs = Array.from(code, (char, i) => (before[i]?.char === char ? before[i] : arrive(char)));
    return { glyphs, lastId };
  }
  // The code got shorter: what follows the removed part slides over without playing again.
  let head = 0;
  while (head < code.length && before[head].char === code[head]) head++;
  let tail = 0;
  while (tail < code.length - head && before[before.length - 1 - tail].char === code[code.length - 1 - tail]) tail++;
  const glyphs = [
    ...before.slice(0, head),
    ...Array.from(code.slice(head, code.length - tail), arrive),
    ...before.slice(before.length - tail).map((glyph) => ({ ...glyph, rank: null })),
  ];
  return { glyphs, lastId };
}

function fieldReducer(state: FieldState, action: FieldAction): FieldState {
  const revision = state.revision + 1;
  switch (action.type) {
    case "reconcile": {
      const next = { ...state, revision };
      if (action.code !== state.shown) {
        Object.assign(next, nextGlyphs(state, action.code));
        next.shown = action.code;
        next.wipe = "none";
        // A code nobody typed here (set by the parent) puts the person after its last character.
        if (action.code !== state.draft) {
          next.draft = action.code;
          next.cursor = action.code.length;
        }
      }
      if (action.status !== state.status) {
        next.status = action.status;
        next.turn = state.turn + 1;
        next.dismissed = false;
        next.wipe = startingWipe(action.status, action.clearOnError, action.code);
      }
      return next;
    }
    case "edit":
      return { ...state, revision, draft: action.code, cursor: action.cursor, dismissed: true };
    case "move":
      return { ...state, revision, cursor: action.cursor };
    case "realign":
      return { ...state, revision };
    case "leave":
      // Dropping the ranks means the characters stay put if the status changes before they are gone.
      return { ...state, wipe: "leaving", glyphs: state.glyphs.map((glyph) => ({ ...glyph, rank: null })) };
    case "emptied":
      return { ...state, revision, draft: "", cursor: 0, wipe: "none" };
  }
}

function startingWipe(status: OtpStatus, clearOnError: boolean, code: string): Wipe {
  return status === "error" && clearOnError && code !== "" ? "hold" : "none";
}

function initialState({ code, status, clearOnError }: { code: string; status: OtpStatus; clearOnError: boolean }): FieldState {
  return {
    draft: code,
    cursor: code.length,
    shown: code,
    status,
    glyphs: Array.from(code, (char, i) => ({ char, id: i, rank: null })),
    lastId: code.length,
    turn: 0,
    dismissed: false,
    wipe: startingWipe(status, clearOnError, code),
    revision: 0,
  };
}

/* ---------- Component ---------- */

export function OtpInput({
  length = 6,
  separator = false,
  numeric = true,
  mask = false,
  size = "md",
  value,
  defaultValue = "",
  onChange,
  onComplete,
  status = "idle",
  errorMessage,
  clearOnError = true,
  onResend,
  resendIn = 30,
  align = "start",
  disabled = false,
  autoFocus = false,
  messages,
  formatTime,
  name,
  className,
}: OtpInputProps) {
  const words = useWords();
  const { lang, locale } = useLocale();
  const text = { ...builtIn(words, lang, locale), ...messages };
  const boxes = boxCount(length);
  const dashAfter = dashPosition(separator, boxes);
  const fit = (raw: string) => readCode(raw, numeric).slice(0, boxes);

  const [state, dispatch] = useReducer(fieldReducer, { code: fit(value ?? defaultValue), status, clearOnError }, initialState);
  const code = fit(value ?? state.draft);
  // Worked out while rendering, not in an effect, so no frame ever shows a new status with the old state.
  if (code !== state.shown || status !== state.status) dispatch({ type: "reconcile", code, status, clearOnError });

  const [focused, setFocused] = useState(false);
  const [startingText] = useState(code);
  const [notice, setNotice] = useState({ text: "", id: 0 });
  const say = (message: string) => setNotice((last) => ({ text: message, id: last.id + 1 }));

  const fieldRef = useRef<HTMLInputElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const chipRef = useRef<HTMLSpanElement>(null);
  /** A press is under way: the browser's own caret placement is ignored until the click picks a box. */
  const pressing = useRef(false);
  const messageId = useId();

  const look: OtpStatus = status === "error" && state.dismissed ? "idle" : status;
  const wiping = state.wipe !== "none";
  const locked = status === "verifying" || status === "success" || wiping;
  const lastReachable = Math.min(code.length, boxes - 1);
  const current = Math.min(state.cursor, lastReachable);
  const partlyFilled = code.length > 0 && code.length < boxes;
  const ringShown = !disabled && (look === "idle" || look === "error") && (focused || partlyFilled);
  const caretShown = ringShown && focused && !locked && current >= code.length;

  /* --- Keeping the real text field in step --- */

  // The filled current box is selected in the text field, so typing replaces it and Backspace clears it natively.
  useLayoutEffect(() => {
    const field = fieldRef.current;
    if (!field) return;
    if (field.value !== code) field.value = code;
    // Safari moves focus to a field whose selection is set, so leave it alone until it has focus.
    if (!focused || !field.matches(":focus")) return;
    const end = Math.min(current + 1, code.length);
    if (field.selectionStart !== current || field.selectionEnd !== end) field.setSelectionRange(current, end);
  }, [state.revision, code, current, focused]);

  // Browsers may select the whole text after a focus by Tab; put the selection back on the current box.
  useEffect(() => {
    if (!focused) return;
    const frame = requestAnimationFrame(() => dispatch({ type: "realign" }));
    return () => cancelAnimationFrame(frame);
  }, [focused]);

  // Stop a character that can't be part of a code before it wipes the selected one.
  useEffect(() => {
    const field = fieldRef.current;
    if (!field) return;
    const refuse = (event: InputEvent) => {
      if (event.inputType.startsWith("insert") && event.data && readCode(event.data, numeric) === "") event.preventDefault();
    };
    field.addEventListener("beforeinput", refuse);
    return () => field.removeEventListener("beforeinput", refuse);
  }, [numeric]);

  useEffect(() => {
    if (autoFocus) fieldRef.current?.focus({ preventScroll: true });
    // Only on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* --- After an error --- */

  const empty = () => {
    dispatch({ type: "emptied" });
    if (code !== "") onChange?.("");
  };
  const latestEmpty = useRef(empty);
  useLayoutEffect(() => {
    latestEmpty.current = empty;
  });

  useEffect(() => {
    const field = fieldRef.current;
    if (!field || state.wipe === "none") return;
    const holding = state.wipe === "hold";
    const wait = holding
      ? tokenMs(field, "--un-duration-depth")
      : tokenMs(field, "--un-duration-moderate") + tokenMs(field, "--un-duration-stagger") * Math.min(boxes, 6);
    const timer = setTimeout(() => {
      if (holding && !prefersStill()) dispatch({ type: "leave" });
      else latestEmpty.current();
    }, wait);
    return () => clearTimeout(timer);
  }, [state.wipe, state.turn, boxes]);

  useEffect(() => {
    const row = rowRef.current;
    if (!row || state.turn === 0 || state.status !== "error" || prefersStill()) return;
    // Each swing eases by itself on a linear timeline; one curve over the whole shake would hide most of it.
    const easing = getComputedStyle(row).getPropertyValue("--un-ease-standard").trim() || "ease";
    const shake = row.animate(
      SWINGS.map((steps) => ({ transform: `translateX(calc(var(--un-space-1) * ${steps}))`, easing })),
      { duration: tokenMs(row, "--un-duration-open"), easing: "linear" },
    );
    return () => shake.cancel();
  }, [state.turn, state.status]);

  /* --- Success chip --- */

  // The frame narrows to the width of its content, which only the browser knows.
  useLayoutEffect(() => {
    const chip = chipRef.current;
    const stage = stageRef.current;
    if (!chip || !stage) return;
    const store = (width: number) => stage.style.setProperty("--_chip-content", `${width}px`);
    store(chip.getBoundingClientRect().width);
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => store(entry.borderBoxSize[0].inlineSize));
    observer.observe(chip);
    return () => observer.disconnect();
  }, []);

  /* --- Announcements --- */

  const errorNode = errorMessage ?? text.error;
  const statusNotice =
    look === "verifying" ? text.verifying
    : look === "success" ? text.success
    : look === "error" ? (typeof errorMessage === "string" ? errorMessage : text.error)
    : "";
  useEffect(() => {
    if (state.turn > 0) say(statusNotice);
  }, [state.turn, statusNotice]);

  /* --- What the person does --- */

  const commit = (next: string, cursor: number) => {
    dispatch({ type: "edit", code: next, cursor });
    if (next === code) return;
    onChange?.(next);
    if (next.length === boxes) onComplete?.(next);
  };

  const move = (cursor: number) => dispatch({ type: "move", cursor: Math.max(0, Math.min(cursor, lastReachable)) });

  // onInput rather than onChange: React skips onChange when a character is typed over the same character.
  const handleInput = (event: FormEvent<HTMLInputElement>) => {
    const field = event.currentTarget;
    if (locked) return dispatch({ type: "realign" });
    const next = fit(field.value);
    // After Backspace the ring stays on the box it emptied, ready to retype.
    const cursor = fit(field.value.slice(0, field.selectionStart ?? field.value.length)).length;
    commit(next, cursor);
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    const pasted = fit(event.clipboardData.getData("text"));
    if (locked || disabled || pasted === "") return;
    if (pasted.length === boxes) return commit(pasted, boxes);
    const { selectionStart, selectionEnd } = event.currentTarget;
    const from = selectionStart ?? current;
    // Written over what is there, or in place of a longer stretch the person selected.
    const to = Math.max(from + pasted.length, (selectionEnd ?? from) - from > 1 ? selectionEnd! : 0);
    commit(fit(code.slice(0, from) + pasted + code.slice(to)), from + pasted.length);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    pressing.current = false;
    if (event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) return;
    const target = {
      ArrowLeft: current - 1,
      ArrowRight: current + 1,
      Home: 0,
      ArrowUp: 0,
      End: lastReachable,
      ArrowDown: lastReachable,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    if (!locked) move(target);
  };

  // Follows a caret moved by the browser itself (a shortcut, a long press). Longer selections are left as they are.
  const handleSelect = (event: { currentTarget: HTMLInputElement }) => {
    const { selectionStart, selectionEnd, value: raw } = event.currentTarget;
    if (pressing.current || locked || raw !== code || selectionStart === null || selectionStart !== selectionEnd) return;
    if (selectionStart !== current || current < code.length) move(selectionStart);
  };

  const pickBox = (event: MouseEvent<HTMLInputElement>) => {
    if (locked) return dispatch({ type: "realign" });
    const middles = Array.from(rowRef.current?.querySelectorAll("[data-box]") ?? [], (box) => {
      const { left, width } = box.getBoundingClientRect();
      return Math.abs(event.clientX - left - width / 2);
    });
    move(middles.indexOf(Math.min(...middles)));
  };

  const handlePointerDown = (event: PointerEvent<HTMLInputElement>) => {
    pressing.current = true;
    // A mouse press goes to its box at once; a touch may still turn into a scroll, so it waits for the click.
    if (event.pointerType === "mouse" && event.button === 0) pickBox(event);
  };

  const handleClick = (event: MouseEvent<HTMLInputElement>) => {
    pressing.current = false;
    // Clicks without a pointer (assistive tech) have no position to go to.
    if (event.detail > 0) pickBox(event);
  };

  /* --- Drawing --- */

  const pastDash = (index: number) => (dashAfter > 0 && index >= dashAfter ? 1 : 0);
  const wait = Number.isFinite(resendIn) ? Math.max(0, Math.ceil(resendIn)) : 0;

  return (
    <div
      className={["un-otp-input", className ?? ""].filter(Boolean).join(" ")}
      data-size={size}
      data-align={align}
      data-look={look}
      data-disabled={disabled || undefined}
    >
      <div
        ref={stageRef}
        className="un-otp-input__stage"
        style={{ "--_boxes": boxes, "--_dashes": dashAfter > 0 ? 1 : 0 } as CSSProperties}
      >
        <div ref={rowRef} className="un-otp-input__row" dir="ltr">
          <div className="un-otp-input__boxes" aria-hidden="true">
            {Array.from({ length: boxes }, (_, i) => {
              const glyph = state.glyphs[i];
              return [
                dashAfter > 0 && i === dashAfter ? <span key="dash" className="un-otp-input__dash" /> : null,
                <span
                  key={i}
                  className="un-otp-input__box"
                  data-box=""
                  style={{ "--_index": i, "--_past": pastDash(i), "--_from-end": code.length - 1 - i } as CSSProperties}
                >
                  {glyph ? (
                    <span
                      key={glyph.id}
                      className="un-otp-input__glyph"
                      data-motion={state.wipe === "leaving" ? "leave" : glyph.rank !== null ? "enter" : undefined}
                      style={{ "--_rank": glyph.rank ?? 0 } as CSSProperties}
                    >
                      {mask ? <span className="un-otp-input__dot" /> : glyph.char}
                    </span>
                  ) : null}
                </span>,
              ];
            })}
            <span
              className="un-otp-input__ring"
              data-shown={ringShown || undefined}
              style={{ "--_otp-slot": current, "--_otp-past": pastDash(current) } as CSSProperties}
            >
              {caretShown ? <span key={current} className="un-otp-input__caret" /> : null}
            </span>
          </div>
          <input
            ref={fieldRef}
            className="un-otp-input__field"
            type="text"
            dir="ltr"
            name={name}
            defaultValue={startingText}
            maxLength={boxes}
            disabled={disabled}
            readOnly={locked}
            inputMode={numeric ? "numeric" : "text"}
            pattern={numeric ? "[0-9]*" : undefined}
            autoComplete="one-time-code"
            autoCapitalize={numeric ? "off" : "characters"}
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="done"
            aria-label={`${text.label}, ${text.count(boxes, numeric)}`}
            aria-invalid={look === "error" || undefined}
            aria-describedby={look === "error" ? messageId : undefined}
            onInput={handleInput}
            onPaste={handlePaste}
            onKeyDown={handleKeyDown}
            onSelect={handleSelect}
            onPointerDown={handlePointerDown}
            onPointerCancel={() => { pressing.current = false; }}
            onClick={handleClick}
            onFocus={() => setFocused(true)}
            onBlur={() => { pressing.current = false; setFocused(false); }}
          />
        </div>
        <div className="un-otp-input__chip" aria-hidden="true">
          <span ref={chipRef} className="un-otp-input__chip-content">
            <span className="un-otp-input__tick"><Icon icon={Tick02Icon} size="sm" /></span>
            <span className="un-otp-input__chip-text">{text.success}</span>
          </span>
        </div>
      </div>

      <ErrorLine id={messageId} open={look === "error"}>{errorNode}</ErrorLine>

      {onResend ? (
        <ResendLine
          key={wait}
          wait={wait}
          text={text}
          formatTime={formatTime ?? ((seconds) => minutesAndSeconds(seconds, locale))}
          disabled={disabled || status === "verifying" || status === "success"}
          gone={status === "success"}
          onReady={() => { if (status !== "success") say(text.canResend); }}
          onPress={(byKeyboard) => {
            say(text.resent);
            onResend();
            // The button is about to be replaced by the countdown; keyboard focus moves to the field instead of getting lost.
            if (byKeyboard && wait > 0) fieldRef.current?.focus({ preventScroll: true });
          }}
        />
      ) : null}

      <span className="un-otp-input__notice" role="status" aria-live="polite">
        <span key={notice.id}>{notice.text}</span>
      </span>
    </div>
  );
}

/** Folds open under the boxes, and keeps its last text while it folds away. */
function ErrorLine({ id, open, children }: { id: string; open: boolean; children: ReactNode }) {
  const lastShown = useRef<ReactNode>(null);
  useLayoutEffect(() => {
    if (open) lastShown.current = children;
  });
  const content = open ? children : lastShown.current;
  return (
    <div className="un-otp-input__error" data-open={open || undefined}>
      <div className="un-otp-input__error-clip">
        <div className="un-otp-input__error-body">
          {content !== null ? (
            <>
              <span className="un-otp-input__alert"><Icon icon={AlertCircleIcon} size="sm" /></span>
              <span id={id} className="un-otp-input__error-text">{content}</span>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}

interface ResendLineProps {
  /** Whole seconds to wait; 0 shows the button at once. */
  wait: number;
  text: OtpMessages;
  formatTime: (seconds: number) => string;
  disabled: boolean;
  gone: boolean;
  onReady: () => void;
  onPress: (byKeyboard: boolean) => void;
}

/** Keeps its own clock, so a tick redraws only this line and a parent re-render never restarts the wait. */
function ResendLine({ wait, text, formatTime, disabled, gone, onReady, onPress }: ResendLineProps) {
  const [left, setLeft] = useState(wait);
  const [round, setRound] = useState(0);
  const latestReady = useRef(onReady);
  useLayoutEffect(() => {
    latestReady.current = onReady;
  });

  useEffect(() => {
    if (wait === 0) return;
    // Measured against the clock: browsers slow timers down in background tabs.
    const end = Date.now() + wait * 1000;
    const timer = setInterval(() => {
      const seconds = Math.max(0, Math.round((end - Date.now()) / 1000));
      setLeft(seconds);
      if (seconds > 0) return;
      clearInterval(timer);
      latestReady.current();
    }, 1000);
    return () => clearInterval(timer);
  }, [wait, round]);

  const swapped = wait > 0 && (round > 0 || left === 0);
  const time = formatTime(left);
  const sentence = text.resendIn(time);
  const at = sentence.indexOf(time);

  return (
    <div className="un-otp-input__resend" data-gone={gone || undefined} inert={gone}>
      <span className="un-otp-input__question">{text.resendQuestion}</span>
      {left > 0 ? (
        <span key={`wait-${round}`} className="un-otp-input__countdown" data-swapped={swapped || undefined}>
          {at < 0 ? sentence : <>{sentence.slice(0, at)}<bdi>{time}</bdi>{sentence.slice(at + time.length)}</>}
        </span>
      ) : (
        <button
          key="ready"
          type="button"
          className="un-otp-input__resend-button"
          data-swapped={swapped || undefined}
          disabled={disabled}
          onClick={(event) => {
            setLeft(wait);
            setRound(round + 1);
            onPress(event.detail === 0);
          }}
        >
          {text.resend}
        </button>
      )}
    </div>
  );
}
