import React from 'react';
import {
  Layers,
  Figma,
  Linkedin,
  Github,
  FileUser,
  User,
  Mail,
  Languages,
} from 'lucide-react';
import { AppId, portfolioData, WindowId } from '../data/portfolioData';
import { EXTERNAL_LINKS, HttpsUrl } from '../data/links';

export const DOCK_APP_ORDER: AppId[] = [
  'projects',
  'figma',
  'linkedin',
  'github',
  'resume',
];

export function renderWindowIcon(
  id: WindowId,
  className = 'h-5 w-5'
): React.ReactNode {
  switch (id) {
    case 'projects':
      return <Layers className={className} />;
    case 'figma':
      return <Figma className={className} />;
    case 'linkedin':
      return <Linkedin className={className} />;
    case 'github':
      return <Github className={className} />;
    case 'resume':
      return <FileUser className={className} />;
    case 'about_txt':
      return <User className={className} />;
    case 'contact':
      return <Mail className={className} />;
    case 'nihongo':
      return <Languages className={className} />;
  }
}

export function getWindowLiveUrl(id: WindowId): HttpsUrl | null {
  switch (id) {
    case 'projects':
      return portfolioData.selectedWork[0].liveUrl;
    case 'figma':
      return EXTERNAL_LINKS.figmaProfile;
    case 'linkedin':
      return EXTERNAL_LINKS.linkedinProfile;
    case 'github':
      return EXTERNAL_LINKS.githubProfile;
    default:
      return null;
  }
}
