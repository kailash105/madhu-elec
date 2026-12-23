import { WhatsAppIcon } from "./icons";
import { WhatsAppLink } from "./ui";

export function FloatingWhatsApp() {
  return (
    <aside aria-label="Quick chat">
      <WhatsAppLink
        plain
        className="fixed right-4 bottom-4 z-30 flex h-14 items-center gap-2 rounded-full bg-chat px-4 font-semibold text-white shadow-[0_10px_28px_-8px_rgb(8_20_49/0.55)] ring-2 ring-white transition-colors hover:bg-chat-dark md:right-6 md:bottom-6 md:px-5"
      >
        <WhatsAppIcon className="size-7" />
        <span className="max-md:sr-only">Chat with us</span>
      </WhatsAppLink>
    </aside>
  );
}
