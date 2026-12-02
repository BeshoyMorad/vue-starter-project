import { createApp } from 'vue';
import { createPinia } from 'pinia';
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate';
import { VueQueryPlugin } from '@tanstack/vue-query';
import { queryClient } from '@/config/queryClient';
import './css/index.css';
import router from './router/index.ts';
import App from './App.vue';
import { error as toastError } from '@/utils/toast';
import i18n, { setupI18n } from './locales';
import { api } from '@/lib/api/client';
import { fetchTableData } from '@/lib/api/table';
import { starterUploader } from '@/lib/api/upload';
import { configureUpload } from '@/lib/upload';
import { configureTable } from '@/lib/table';
import { setupApiInterceptors } from '@/lib/api/interceptors';

// Every table fetches with the Axios client and reads the starter backend (`createContract()`).
// For another backend add `contract: createContract({ ... })` here (see `src/lib/table/contract.ts`).
configureTable({ fetcher: fetchTableData });

// How files reach storage: the starter's presigned-url flow. Point this at your own uploader.
configureUpload({ uploader: starterUploader });

async function bootstrap(): Promise<void> {
  await setupI18n();
  setupApiInterceptors(api);

  const app = createApp(App);

  app.config.errorHandler = (err, _instance, info) => {
    // eslint-disable-next-line no-console
    console.error('[Global Vue Error]:', err, info);
    toastError(i18n.global.t('common.unexpectedError'));
  };

  const pinia = createPinia();
  pinia.use(piniaPluginPersistedstate);

  app.use(pinia).use(i18n).use(VueQueryPlugin, { queryClient }).use(router).mount('#app');
}

void bootstrap();
