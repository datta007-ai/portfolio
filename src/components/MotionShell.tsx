import React from 'react';
import { MotionConfig } from 'framer-motion';

export const MotionShell: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <MotionConfig reducedMotion="user">{children}</MotionConfig>
);
