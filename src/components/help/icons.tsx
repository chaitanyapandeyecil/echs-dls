import ChatIcon from "@mui/icons-material/ChatBubbleOutlineRounded";
import CodeIcon from "@mui/icons-material/CodeRounded";
import CardIcon from "@mui/icons-material/CreditCardOutlined";
import FolderIcon from "@mui/icons-material/FolderOutlined";
import PersonIcon from "@mui/icons-material/PersonOutlined";
import RocketIcon from "@mui/icons-material/RocketLaunchOutlined";
import SettingsIcon from "@mui/icons-material/SettingsOutlined";
import ShieldIcon from "@mui/icons-material/ShieldOutlined";
import type { SvgIconProps } from "@mui/material/SvgIcon";
import SvgIcon from "@mui/material/SvgIcon";

export const TOPIC_ICONS = {
  folder: FolderIcon,
  rocket: RocketIcon,
  person: PersonIcon,
  shield: ShieldIcon,
  chat: ChatIcon,
  card: CardIcon,
  settings: SettingsIcon,
  code: CodeIcon,
} as const;

export function TopicIcon({ name, ...props }: SvgIconProps & { name: string }) {
  const Icon = TOPIC_ICONS[name as keyof typeof TOPIC_ICONS] ?? FolderIcon;
  return <Icon {...props} />;
}

export function LogoMark(props: SvgIconProps) {
  return (
    <SvgIcon {...props} viewBox="0 0 24 24">
      <path d="M12 1c.9 6.6 4.4 10.1 11 11-6.6.9-10.1 4.4-11 11-.9-6.6-4.4-10.1-11-11C7.6 11.1 11.1 7.6 12 1Z" />
    </SvgIcon>
  );
}
