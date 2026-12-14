import {
  ArrowUpRight,
  Book,
  ChatBubble,
  ClipboardCheck,
  Copy,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Menu,
  Star,
  Xmark,
} from 'iconoir-react';

const ICONOIR_MAP = {
  text: Book,
  chat: ChatBubble,
  link: Copy,
  clipboard: ClipboardCheck,
  location: MapPin,
  star: Star,
  github: Github,
  linkedin: Linkedin,
  mail: Mail,
  external: ArrowUpRight,
  menu: Menu,
  close: Xmark,
};

function RenderIconoir({ name, className = '' }) {
  const IconComponent = ICONOIR_MAP[name];
  if (!IconComponent) return null;

  return (
    <IconComponent
      width={14}
      height={14}
      strokeWidth={1.65}
      aria-hidden="true"
      className={className}
      style={{ display: 'block', flexShrink: 0, opacity: 0.78 }}
    />
  );
}

export function AssetIcon({ name, className = '' }) {
  return <RenderIconoir name={name} className={className} />;
}

export function PlaceholderIcon({ name, className = '' }) {
  return <RenderIconoir name={name} className={className} />;
}
