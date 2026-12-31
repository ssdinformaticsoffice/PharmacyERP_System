import React from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Home from './Pages/Home'
import StoreAdminLayout from './StoreAdmin/StoreAdminLayout'
import PublicSiteLayout from './PublicSite/PublicSiteLayout'
import PublicHome from './PublicSite/Pages/PublicHome'
import PublicMedicines from './PublicSite/Pages/PublicMedicines'
import PublicServices from './PublicSite/Pages/PublicServices'
import PublicAbout from './PublicSite/Pages/PublicAbout'
import PublicContact from './PublicSite/Pages/PublicContact'

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/admin" element={<StoreAdminLayout />} />
        <Route path="/admin/*" element={<StoreAdminLayout />} />

        {/* 5-Page Public Pharmacy Website (opened in new tab from StoreAdmin -> Website) */}
        <Route path="/site/:subdomain" element={<PublicSiteLayout />}>
          <Route index element={<PublicHome />} />
          <Route path="medicines" element={<PublicMedicines />} />
          <Route path="services" element={<PublicServices />} />
          <Route path="about" element={<PublicAbout />} />
          <Route path="contact" element={<PublicContact />} />
        </Route>

        <Route path="*" element={<Home />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
