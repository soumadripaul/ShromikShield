import { createRoot } from 'react-dom/client'
import '@fontsource/hind-siliguri/400.css'
import '@fontsource/hind-siliguri/600.css'
import '@fontsource/anek-bangla/700.css'
import './index.css'
import App from './App.jsx'
import { Provider } from './store.jsx'
createRoot(document.getElementById('root')).render(<Provider><App /></Provider>)
