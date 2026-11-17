/**
 * NEXUS AI Enterprise Design System — Master Tokens Bundle
 */

import { palette, semanticColors } from './colors';
import { typography } from './typography';
import { spacing } from './spacing';
import { elevation } from './elevation';
import { radius } from './radius';
import { motion } from './motion';
import { zIndex } from './zIndex';

export const tokens = {
  palette,
  semanticColors,
  typography,
  spacing,
  elevation,
  radius,
  motion,
  zIndex,
} as const;

export type DesignTokens = typeof tokens;
