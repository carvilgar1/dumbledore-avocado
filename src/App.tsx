import { AppShell } from './AppShell'
import { I18nProvider } from './i18n/I18nProvider'

export default function App() {
  return (
    <I18nProvider>
      <AppShell />
    </I18nProvider>
  )
}
