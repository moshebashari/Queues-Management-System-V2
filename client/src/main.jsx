import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ConfigProvider, theme } from 'antd';
import heIL from 'antd/locale/he_IL';
import { useSystemDarkMode } from './hooks/useSystemDarkMode';
import App from './App';

function Root() {
  const isDark = useSystemDarkMode();

  return (
    <ConfigProvider
      direction="rtl"
      locale={heIL}
      theme={{
        algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: {
          colorPrimary: '#b8522d', // טרקוטה - נשמר בשני המצבים
          borderRadius: 12,
          fontFamily: "'Assistant', 'Heebo', sans-serif",
          ...(isDark
            ? {
              colorBgLayout: '#171412',    // רקע חם כהה שתואם לטרקוטה
              colorBgContainer: '#211c19', // רקע כרטיסים כהה
              colorBorder: '#3a322c',      // גבול עדין כהה
            }
            : {
              colorBgLayout: '#f6f1ea',    // רקע חול
              colorBgContainer: '#fbf8f3', // רקע כרטיסים
              colorBorder: '#e5dccf',      // גבול עדין
            }),
        },
        components: {
          Button: {
            contentFontSize: 14,
            contentFontSizeLG: 14,
            contentFontSizeSM: 14,
            paddingInline: 10,
            paddingInlineLG: 10,
            paddingInlineSM: 10,
            controlHeight: 30,
            borderRadius: 5,
          },
          Select: {
            fontSize: 14,
            optionFontSize: 14,
          },
          Layout: {
            headerBg: isDark ? '#211c19' : '#fbf8f3',
            headerColor: isDark ? '#f3ece4' : '#2b241f',
          },
        },
      }}
    >
      <App />
    </ConfigProvider>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Root />
  </StrictMode>
);
