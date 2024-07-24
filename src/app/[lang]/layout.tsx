// Third-party Imports
import 'react-perfect-scrollbar/dist/css/styles.css'

import { i18n } from '@/configs/i18n'
import type { Locale } from '@/configs/i18n'

// Type Imports
import type { ChildrenType } from '@core/types'

// Style Imports
import '@/app/globals.css'

// Generated Icon CSS Imports
import '@assets/iconify-icons/generated-icons.css'

export const metadata = {
  title: 'Ventafiel',
  description: ''
}

const RootLayout = ({ children, params }: ChildrenType & { params: { lang: Locale } }) => {
  // Vars
  const direction = i18n.langDirection[params.lang]

  return (
    <html id='__next' lang={params.lang} dir={direction}>
      <head>
        {/* Firebase SDKs */}
        <script
          type='module'
          dangerouslySetInnerHTML={{
            __html: `
          // Import the functions you need from the SDKs you need
          import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
          import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-analytics.js";

          // Your web app's Firebase configuration
          const firebaseConfig = {
            apiKey: "AIzaSyBG98X3pZqOR0oe4GuItrZJ_YE05VWZ1IM",
            authDomain: "ventafiel-d9a62.firebaseapp.com",
            projectId: "ventafiel-d9a62",
            storageBucket: "ventafiel-d9a62.appspot.com",
            messagingSenderId: "306334523499",
            appId: "1:306334523499:web:72e69c0f8f5ee8f9ebd12e",
            measurementId: "G-SRCXJMZFMV"
          };

          // Initialize Firebase
          const app = initializeApp(firebaseConfig);
          const analytics = getAnalytics(app);
        `
          }}
        />
      </head>

      <body className='flex is-full min-bs-full flex-auto flex-col'>{children}</body>
    </html>
  )
}

export default RootLayout
