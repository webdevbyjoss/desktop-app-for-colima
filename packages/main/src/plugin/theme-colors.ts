/**********************************************************************
 * Copyright (C) 2026 Desktop app for Colima contributors
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *
 * SPDX-License-Identifier: Apache-2.0
 ***********************************************************************/

// The look of the application. Colors only: shapes and spacing are in packages/renderer/src/theme/theme.css.
// Every color that is not listed here keeps its upstream value, and so do the high contrast themes.

export interface ThemeColor {
  light: string;
  dark: string;
}

const SURFACE: ThemeColor = { light: '#ffffff', dark: '#141517' };
const ROW_HOVER: ThemeColor = { light: '#f7faf9', dark: '#1a1c1f' };
const POPOVER: ThemeColor = { light: '#ffffff', dark: '#1d1f23' };
const INSET: ThemeColor = { light: '#fafbfc', dark: '#101113' };
const DISABLED_BG: ThemeColor = { light: '#f5f6f8', dark: '#1d1f23' };
const TEXT: ThemeColor = { light: '#15181c', dark: '#f2f3f5' };
const MUTED: ThemeColor = { light: '#555b65', dark: '#b1b6be' };
const SUBTLE: ThemeColor = { light: '#6a707b', dark: '#9299a3' };
const DISABLED: ThemeColor = { light: '#a3a8b1', dark: '#626872' };
const LINE: ThemeColor = { light: '#e7e9ed', dark: '#292c31' };
const LINE_STRONG: ThemeColor = { light: '#cdd1d8', dark: '#444950' };
const HOVER: ThemeColor = { light: 'rgb(21 24 28 / 0.04)', dark: 'rgb(255 255 255 / 0.06)' };
const SELECTED: ThemeColor = { light: 'rgb(15 118 110 / 0.09)', dark: 'rgb(92 196 181 / 0.14)' };
const ACCENT: ThemeColor = { light: '#0f766e', dark: '#5cc4b5' };
const ACCENT_HOVER: ThemeColor = { light: '#0b5f59', dark: '#7ad3c6' };
const ACCENT_SOFT: ThemeColor = { light: '#e3f3f0', dark: '#19322f' };
const ON_ACCENT: ThemeColor = { light: '#ffffff', dark: '#0d1f1d' };
const QUIET_HOVER: ThemeColor = { light: '#f5f7f8', dark: '#24272b' };
const TOOLTIP: ThemeColor = { light: '#15181c', dark: '#f2f3f5' };
const ON_TOOLTIP: ThemeColor = { light: '#ffffff', dark: '#15181c' };
const GREEN: ThemeColor = { light: '#2f7d3b', dark: '#6fbf7a' };
const RED: ThemeColor = { light: '#b3261e', dark: '#f08a80' };
const RED_SOFT: ThemeColor = { light: '#fdf0ee', dark: '#3b201e' };
const RED_SOFT_HOVER: ThemeColor = { light: '#fbe3e0', dark: '#4c2825' };
const AMBER: ThemeColor = { light: '#92500a', dark: '#e5ac52' };
const BLUE: ThemeColor = { light: '#2768b3', dark: '#7fb2ea' };
const NEUTRAL: ThemeColor = { light: '#6a707b', dark: '#9299a3' };
const CONTRAST: ThemeColor = { light: '#ffffff', dark: '#15181c' };
const TERMINAL: ThemeColor = { light: '#ffffff', dark: '#101113' };
const NONE: ThemeColor = { light: 'transparent', dark: 'transparent' };

export const THEME_COLORS: ReadonlyMap<string, ThemeColor> = new Map([
  // Window: title bar, navigation and status bar share one quiet surface
  ['global-nav-bg', SURFACE],
  ['secondary-nav-bg', SURFACE],
  ['titlebar-bg', SURFACE],
  ['statusbar-bg', SURFACE],
  ['statusbar-area-bg', SURFACE],
  ['global-nav-bg-border', LINE],
  ['statusbar-area-border', LINE],
  ['global-nav-icon', MUTED],
  ['secondary-nav-text', MUTED],
  ['titlebar-icon', MUTED],
  ['statusbar-text', MUTED],
  ['statusbar-label', MUTED],
  ['secondary-nav-expander', MUTED],
  ['global-nav-icon-hover', TEXT],
  ['secondary-nav-header-text', TEXT],
  ['secondary-nav-text-hover', TEXT],
  ['titlebar-text', TEXT],
  ['global-nav-icon-hover-bg', HOVER],
  ['secondary-nav-text-hover-bg', HOVER],
  ['titlebar-hover-bg', HOVER],
  ['statusbar-hover-bg', HOVER],
  ['global-nav-icon-selected-bg', SELECTED],
  ['secondary-nav-selected-bg', SELECTED],
  ['global-nav-icon-selected', ACCENT],
  ['secondary-nav-text-selected', ACCENT],
  ['global-nav-icon-selected-highlight', ACCENT],
  ['secondary-nav-selected-highlight', ACCENT],
  ['notification-dot', ACCENT],
  ['global-nav-icon-inset-bg', INSET],
  // Pages and cards
  ['content-bg', SURFACE],
  ['invert-content-bg', SURFACE],
  ['content-card-bg', SURFACE],
  ['details-bg', SURFACE],
  ['content-dashboard-card-bg', SURFACE],
  ['invert-content-card-bg', SURFACE],
  ['content-card-carousel-card-bg', SURFACE],
  ['card-bg', SURFACE],
  ['details-card-bg', SURFACE],
  ['content-card-hover-bg', ROW_HOVER],
  ['content-dashboard-card-hover-bg', ROW_HOVER],
  ['content-card-carousel-card-hover-bg', ROW_HOVER],
  ['terminal-background', TERMINAL],
  ['content-card-inset-bg', INSET],
  ['content-card-hover-inset-bg', INSET],
  ['details-empty-cmdline-bg', INSET],
  ['content-header', TEXT],
  ['content-card-header-text', TEXT],
  ['content-card-title', TEXT],
  ['content-card-carousel-card-header-text', TEXT],
  ['invert-content-header-text', TEXT],
  ['invert-content-header2-text', TEXT],
  ['invert-content-card-header-text', TEXT],
  ['card-header-text', TEXT],
  ['details-card-text', TEXT],
  ['details-empty-header', TEXT],
  ['details-empty-cmdline-text', TEXT],
  ['content-text', MUTED],
  ['content-card-text', MUTED],
  ['content-card-carousel-card-text', MUTED],
  ['invert-content-card-text', MUTED],
  ['card-text', MUTED],
  ['details-body-text', MUTED],
  ['details-empty-sub-header', MUTED],
  ['details-card-header', MUTED],
  ['content-header-icon', MUTED],
  ['content-card-icon', MUTED],
  ['content-card-light-title', MUTED],
  ['content-sub-header', MUTED],
  ['content-breadcrumb', SUBTLE],
  ['content-breadcrumb-2', SUBTLE],
  ['details-empty-icon', SUBTLE],
  ['invert-content-info-icon', SUBTLE],
  ['invert-content-button-inactive', SUBTLE],
  ['content-divider', LINE],
  ['content-card-border', LINE],
  ['content-table-border', LINE],
  ['invert-content-divider', LINE],
  ['content-card-border-selected', ACCENT],
  ['invert-content-button-active', ACCENT],
  ['content-card-selected-bg', ACCENT_SOFT],
  ['content-card-carousel-nav', LINE_STRONG],
  ['content-card-carousel-hover-nav', SUBTLE],
  ['content-card-carousel-disabled-nav', LINE],
  // Tables and tabs
  ['table-header-text', SUBTLE],
  ['table-body-text-sub-highlight', SUBTLE],
  ['table-body-text-sub-secondary', SUBTLE],
  ['table-header-unsorted', DISABLED],
  ['table-body-text', MUTED],
  ['tab-text', MUTED],
  ['button-tab-text', MUTED],
  ['table-body-text-highlight', TEXT],
  ['tab-text-highlight', TEXT],
  ['button-tab-text-selected', TEXT],
  ['tab-highlight', TEXT],
  ['button-tab-border-selected', TEXT],
  ['tab-hover', LINE_STRONG],
  ['button-tab-hover-border', LINE_STRONG],
  // Fields
  ['input-field-bg', SURFACE],
  ['input-field-focused-bg', SURFACE],
  ['input-field-hover-bg', SURFACE],
  ['select-bg', SURFACE],
  ['input-field-disabled-bg', DISABLED_BG],
  ['input-field-focused-text', TEXT],
  ['input-toggle-on-text', TEXT],
  ['input-toggle-off-text', TEXT],
  ['input-select-hover-text', TEXT],
  ['input-field-hover-text', SUBTLE],
  ['input-field-placeholder-text', SUBTLE],
  ['input-field-icon', SUBTLE],
  ['input-field-focused-icon', SUBTLE],
  ['input-field-hover-icon', SUBTLE],
  ['input-checkbox-unchecked', SUBTLE],
  ['input-checkbox-focused-unchecked', SUBTLE],
  ['input-toggle-off-bg', SUBTLE],
  ['input-toggle-off-focused-bg', SUBTLE],
  ['input-toggle-disabled-text', SUBTLE],
  ['input-field-stroke', LINE_STRONG],
  ['input-field-stroke-readonly', LINE_STRONG],
  ['input-toggle-off-disabled-bg', LINE_STRONG],
  ['input-toggle-on-disabled-bg', LINE_STRONG],
  ['input-slider-track-bg', LINE_STRONG],
  ['input-field-hover-stroke', ACCENT],
  ['input-checkbox-indeterminate', ACCENT],
  ['input-checkbox-focused-indeterminate', ACCENT],
  ['input-checkbox-checked', ACCENT],
  ['input-checkbox-focused-checked', ACCENT],
  ['input-toggle-on-bg', ACCENT],
  ['input-toggle-on-focused-bg', ACCENT],
  ['input-field-disabled-text', DISABLED],
  ['input-field-disabled-icon', DISABLED],
  ['input-checkbox-disabled', DISABLED],
  ['input-field-error-text', RED],
  ['input-field-stroke-error', RED],
  // Buttons and links
  ['default-text-link', ACCENT],
  ['link', ACCENT],
  ['button-focus-ring', ACCENT],
  ['button-spinner', ACCENT],
  ['action-button-spinner', ACCENT],
  ['default-item-hover', HOVER],
  ['link-hover-bg', HOVER],
  ['button-link-hover-bg', HOVER],
  ['button-close-hover-bg', HOVER],
  ['button-icon-hover-bg', HOVER],
  ['action-button-hover-bg', HOVER],
  ['button-primary-bg', ACCENT],
  ['button-primary-hover-bg', ACCENT_HOVER],
  ['button-primary-text', ON_ACCENT],
  ['button-text', ON_ACCENT],
  ['button-secondary', SURFACE],
  ['button-secondary-bg', SURFACE],
  ['button-secondary-border', LINE_STRONG],
  ['button-secondary-hover', QUIET_HOVER],
  ['button-secondary-hover-bg', QUIET_HOVER],
  ['button-primary-border', NONE],
  ['button-danger-border', NONE],
  ['button-icon-bg', NONE],
  ['action-button-bg', NONE],
  ['button-secondary-text', TEXT],
  ['button-link-text', TEXT],
  ['button-icon-hover-text', TEXT],
  ['button-icon-primary-text', TEXT],
  ['button-icon-primary-hover-text', TEXT],
  ['action-button-hover-text', TEXT],
  ['action-button-primary-text', TEXT],
  ['action-button-primary-hover-text', TEXT],
  ['button-detailed-text', TEXT],
  ['button-detailed-hover-text', TEXT],
  ['action-button-details-text', TEXT],
  ['action-button-details-hover-text', TEXT],
  ['button-help-link-text', TEXT],
  ['button-icon-text', MUTED],
  ['action-button-text', MUTED],
  ['button-disabled', DISABLED_BG],
  ['button-disabled-bg', DISABLED_BG],
  ['button-detailed-disabled-bg', DISABLED_BG],
  ['action-button-details-disabled-bg', DISABLED_BG],
  ['button-detailed-bg', SURFACE],
  ['action-button-details-bg', SURFACE],
  ['button-disabled-text', DISABLED],
  ['button-icon-disabled-text', DISABLED],
  ['button-detailed-disabled-text', DISABLED],
  ['action-button-disabled-text', DISABLED],
  ['action-button-details-disabled-text', DISABLED],
  ['button-danger-disabled-text', DISABLED],
  ['button-danger-disabled-border', LINE],
  ['button-danger-text', RED],
  ['button-danger-hover-text', RED],
  ['button-focus-ring-danger', RED],
  ['button-danger-bg', RED_SOFT],
  ['button-danger-hover-bg', RED_SOFT_HOVER],
  // Menus, dialogs and tooltips
  ['modal-bg', POPOVER],
  ['modal-header-bg', POPOVER],
  ['dropdown-bg', POPOVER],
  ['modal-header-text', TEXT],
  ['modal-text-hover', TEXT],
  ['dropdown-item-text', TEXT],
  ['dropdown-item-hover-text', TEXT],
  ['modal-dropdown-text', TEXT],
  ['modal-text', MUTED],
  ['dropdown-label-text', SUBTLE],
  ['modal-border', LINE],
  ['modal-header-divider', LINE],
  ['dropdown-divider', LINE],
  ['dropdown-separator', LINE],
  ['dropdown-ring', LINE],
  ['dropdown-hover-ring', LINE],
  ['dropdown-border', LINE],
  ['tooltip-border', LINE],
  ['dropdown-item-hover-bg', HOVER],
  ['modal-dropdown-highlight', HOVER],
  ['dropdown-disabled-item-text', DISABLED],
  ['dropdown-disabled-item-bg', NONE],
  ['tooltip-inner-border', NONE],
  ['tooltip-outer-border', NONE],
  ['tooltip-bg', TOOLTIP],
  ['tooltip-text', ON_TOOLTIP],
  // Status
  ['label-bg', SURFACE],
  ['label-text', MUTED],
  ['label-primary-bg', ACCENT_SOFT],
  ['badge-bundled-extension-bg', ACCENT_SOFT],
  ['label-primary-text', ACCENT],
  ['badge-text', ACCENT],
  ['state-info', ACCENT],
  ['progressBar-text', ACCENT],
  ['progressBar-in-progress-bg', ACCENT],
  ['onboarding-active-dot-bg', ACCENT],
  ['onboarding-active-dot-border', ACCENT],
  ['status-running', GREEN],
  ['status-starting', GREEN],
  ['status-healthy', GREEN],
  ['status-connected', GREEN],
  ['state-success', GREEN],
  ['status-terminated', RED],
  ['status-dead', RED],
  ['state-error', RED],
  ['status-waiting', AMBER],
  ['status-degraded', AMBER],
  ['state-warning', AMBER],
  ['status-created', BLUE],
  ['status-updated', BLUE],
  ['status-progressing', BLUE],
  ['status-contrast', CONTRAST],
  ['status-stopped', NEUTRAL],
  ['status-exited', NEUTRAL],
  ['status-not-running', NEUTRAL],
  ['status-paused', NEUTRAL],
  ['status-unknown', NEUTRAL],
  ['status-disconnected', NEUTRAL],
  ['status-ready', NEUTRAL],
  ['progressBar-bg', LINE],
  ['progressBar-in-progress-border', NONE],
  // Notifications
  ['toast-success-bg', POPOVER],
  ['toast-error-bg', POPOVER],
  ['toast-warning-bg', POPOVER],
  ['toast-info-bg', POPOVER],
  ['toast-success-color', TEXT],
  ['toast-error-color', TEXT],
  ['toast-warning-color', TEXT],
  ['toast-info-color', TEXT],
  ['toast-success-bar-bg', GREEN],
  ['toast-error-bar-bg', RED],
  ['toast-warning-bar-bg', AMBER],
  ['toast-info-bar-bg', ACCENT],
]);
