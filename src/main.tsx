import React from 'react'
import ReactDOM from 'react-dom/client'
import { Provider } from 'tinybase/ui-react'
import { store, indexes } from '@/lib/store'
import App from '@/App'
import '@/index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Provider store={store} indexes={indexes}>
      <App />
    </Provider>
  </React.StrictMode>,
)
