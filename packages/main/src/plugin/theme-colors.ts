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

const CANVAS: ThemeColor = { light: '#f6f5f2', dark: '#191918' };
const PANEL: ThemeColor = { light: '#ffffff', dark: '#20201f' };
const RAISED: ThemeColor = { light: '#f8f7f5', dark: '#292927' };
const ROW_HOVER: ThemeColor = { light: '#f8f7f5', dark: '#272725' };
const POPOVER: ThemeColor = { light: '#ffffff', dark: '#2e2e2c' };
const INSET: ThemeColor = { light: '#f1f0ec', dark: '#171716' };
const TEXT: ThemeColor = { light: '#1c1b19', dark: '#f1f0ec' };
const MUTED: ThemeColor = { light: '#5d5b55', dark: '#b5b3ab' };
const SUBTLE: ThemeColor = { light: '#706e67', dark: '#9b9991' };
const DISABLED: ThemeColor = { light: '#a8a69e', dark: '#6b6963' };
const LINE: ThemeColor = { light: '#e7e5df', dark: '#343432' };
const LINE_STRONG: ThemeColor = { light: '#cfccc4', dark: '#4a4a46' };
const HOVER: ThemeColor = { light: 'rgb(28 27 25 / 0.05)', dark: 'rgb(255 255 255 / 0.06)' };
const SELECTED: ThemeColor = { light: 'rgb(28 27 25 / 0.08)', dark: 'rgb(255 255 255 / 0.1)' };
const ACCENT: ThemeColor = { light: '#0f766e', dark: '#5cc4b5' };
const ACCENT_SOFT: ThemeColor = { light: '#e0f1ee', dark: '#1d3a36' };
const SOLID: ThemeColor = { light: '#1f1e1c', dark: '#f1f0ec' };
const SOLID_HOVER: ThemeColor = { light: '#3d3b37', dark: '#d9d7d0' };
const ON_SOLID: ThemeColor = { light: '#ffffff', dark: '#1c1b19' };
const QUIET: ThemeColor = { light: '#efeeea', dark: '#3b3b38' };
const QUIET_HOVER: ThemeColor = { light: '#e5e3dd', dark: '#484844' };
const GREEN: ThemeColor = { light: '#2f7d3b', dark: '#6fbf7a' };
const RED: ThemeColor = { light: '#b3261e', dark: '#f08a80' };
const RED_SOFT: ThemeColor = { light: '#fbe9e7', dark: '#452320' };
const RED_SOFT_HOVER: ThemeColor = { light: '#f6d9d6', dark: '#562b27' };
const AMBER: ThemeColor = { light: '#92500a', dark: '#e5ac52' };
const BLUE: ThemeColor = { light: '#2768b3', dark: '#7fb2ea' };
const NEUTRAL: ThemeColor = { light: '#706e67', dark: '#9b9991' };
const CONTRAST: ThemeColor = { light: '#ffffff', dark: '#1c1b19' };
const TERMINAL: ThemeColor = { light: '#ffffff', dark: '#171716' };
const NONE: ThemeColor = { light: 'transparent', dark: 'transparent' };

export const THEME_COLORS: ReadonlyMap<string, ThemeColor> = new Map([
  // Window: title bar, navigation and status bar share one quiet surface
  ['global-nav-bg', CANVAS],
  ['secondary-nav-bg', CANVAS],
  ['titlebar-bg', CANVAS],
  ['statusbar-bg', CANVAS],
  ['statusbar-area-bg', CANVAS],
  ['global-nav-bg-border', LINE],
  ['statusbar-area-border', LINE],
  ['global-nav-icon', MUTED],
  ['secondary-nav-text', MUTED],
  ['titlebar-icon', MUTED],
  ['statusbar-text', MUTED],
  ['statusbar-label', MUTED],
  ['secondary-nav-expander', MUTED],
  ['global-nav-icon-hover', TEXT],
  ['global-nav-icon-selected', TEXT],
  ['secondary-nav-header-text', TEXT],
  ['secondary-nav-text-hover', TEXT],
  ['secondary-nav-text-selected', TEXT],
  ['titlebar-text', TEXT],
  ['global-nav-icon-hover-bg', HOVER],
  ['secondary-nav-text-hover-bg', HOVER],
  ['titlebar-hover-bg', HOVER],
  ['statusbar-hover-bg', HOVER],
  ['global-nav-icon-selected-bg', SELECTED],
  ['secondary-nav-selected-bg', SELECTED],
  ['global-nav-icon-selected-highlight', ACCENT],
  ['secondary-nav-selected-highlight', ACCENT],
  ['notification-dot', ACCENT],
  ['global-nav-icon-inset-bg', INSET],
  // Pages and cards
  ['content-bg', PANEL],
  ['invert-content-bg', PANEL],
  ['content-card-bg', PANEL],
  ['details-bg', PANEL],
  ['content-dashboard-card-bg', PANEL],
  ['content-card-hover-bg', ROW_HOVER],
  ['content-dashboard-card-hover-bg', ROW_HOVER],
  ['content-card-carousel-card-hover-bg', ROW_HOVER],
  ['invert-content-card-bg', RAISED],
  ['content-card-carousel-card-bg', RAISED],
  ['card-bg', RAISED],
  ['details-card-bg', RAISED],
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
  ['content-card-carousel-nav', QUIET],
  ['content-card-carousel-hover-nav', QUIET_HOVER],
  ['content-card-carousel-disabled-nav', RAISED],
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
  ['input-field-bg', PANEL],
  ['input-field-focused-bg', PANEL],
  ['input-field-hover-bg', PANEL],
  ['input-field-disabled-bg', RAISED],
  ['select-bg', RAISED],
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
  ['button-primary-bg', SOLID],
  ['button-primary-hover-bg', SOLID_HOVER],
  ['button-primary-text', ON_SOLID],
  ['button-text', ON_SOLID],
  ['button-secondary', QUIET],
  ['button-secondary-bg', QUIET],
  ['button-secondary-hover', QUIET_HOVER],
  ['button-secondary-hover-bg', QUIET_HOVER],
  ['button-primary-border', NONE],
  ['button-secondary-border', NONE],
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
  ['button-disabled', RAISED],
  ['button-disabled-bg', RAISED],
  ['button-detailed-disabled-bg', RAISED],
  ['action-button-details-disabled-bg', RAISED],
  ['button-detailed-bg', PANEL],
  ['action-button-details-bg', PANEL],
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
  ['tooltip-bg', SOLID],
  ['tooltip-text', ON_SOLID],
  // Status
  ['label-bg', QUIET],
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
  ['progressBar-bg', QUIET],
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
