import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ConfigProvider } from 'antd';
import heIL from 'antd/locale/he_IL';
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ConfigProvider
      direction="rtl"
      locale={heIL}
      theme={{
        token: {
          colorPrimary: '#b8522d',      // טרקוטה
          colorBgLayout: '#f6f1ea',     // רקע חול
          colorBgContainer: '#fbf8f3',  // רקע כרטיסים
          colorBorder: '#e5dccf',       // גבול עדין
          borderRadius: 12,
        },
      }}
    >
      <App />
    </ConfigProvider>
  </StrictMode>
)
