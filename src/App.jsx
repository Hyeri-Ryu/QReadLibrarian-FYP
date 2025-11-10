import React from 'react';
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import './App.css';
import Login from './components/Login';
import ForgotPassword from './components/ForgotPassword';
import ResetPassword from './components/ResetPassword';
import OTP from './components/OTP';
import Home from './components/Home';
import Scan from './components/Scan';
import SearchBook from './components/SearchBook';
import AddBook from './components/AddBook';
import AccountSettings from './components/AccountSettings';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/ForgotPassword" element={<ForgotPassword />} />
        <Route path="/ResetPassword" element={<ResetPassword />} />
        <Route path="/OTP" element={<OTP />} />
        <Route path="/Home" element={<Home />} />
        <Route path="/Scan" element={<Scan />} />
        <Route path="/SearchBook" element={<SearchBook />} />
        <Route path="/AddBook" element={<AddBook />} />
        <Route path="/AccountSettings" element={<AccountSettings />} />
      </Routes>
    </Router>
  );
}

export default App;