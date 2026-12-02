export const TEST_IDS = {
  auth: {
    login: {
      form: 'login-form',
      email: 'login-form-email',
      password: 'login-form-password',
      submitButton: 'login-submit-button',
    },
  },
  table: {
    pagination: {
      limit: 'table-pagination-limit',
      limitOption: 'table-pagination-limit-option',
      previous: 'table-pagination-previous',
      next: 'table-pagination-next',
    },
    retry: 'table-pagination-retry',
  },
  errorPage: {
    action: 'error-page-action',
  },
  toast: {
    status: 'toast-status',
    message: 'toast-message',
    close: 'toast-close',
  },
  imageCropperDialog: {
    cancelButton: 'image-cropper-dialog-cancel',
    applyButton: 'image-cropper-dialog-apply',
  },
  starter: {
    dashboard: 'starter-dashboard',
    card: 'starter-card',
    cardTitle: 'starter-card-title',
    cardDescription: 'starter-card-description',
    filterToggle: 'starter-filter-toggle',
    loading: 'starter-loading',
    error: 'starter-error',
    noData: 'starter-no-data',
  },
  charts: {
    donutCard: 'charts-donut-card',
    areaCard: 'charts-area-card',
    barCard: 'charts-bar-card',
    guidelinesCard: 'charts-guidelines-card',
  },
} as const;
