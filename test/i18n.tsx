import { renderToStaticMarkup } from 'react-dom/server';
import { I18n } from '@/components/layout/i18n-provider';
import { ConfirmProvider } from '@/components/common/confirm-dialog';

// render: renderToStaticMarkup inside the English I18n provider, for components that use Lingui.
export const render = (node: React.ReactNode) => renderToStaticMarkup(<I18n><ConfirmProvider>{node}</ConfirmProvider></I18n>);
