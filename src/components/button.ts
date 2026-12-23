export type ButtonLook = "primary" | "chat" | "outline" | "outline-light" | "navy";

const looks: Record<ButtonLook, string> = {
  primary: "bg-electric-600 text-white hover:bg-electric-700",
  chat: "bg-chat text-white hover:bg-chat-dark",
  outline: "border border-navy-700/40 text-navy-900 hover:border-electric-600 hover:text-electric-700",
  "outline-light": "border border-white/50 text-white hover:border-white hover:bg-white/10",
  navy: "bg-navy-900 text-white hover:bg-navy-700",
};

export function buttonClass(look: ButtonLook = "primary") {
  return `inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-center font-semibold transition-colors ${looks[look]}`;
}
