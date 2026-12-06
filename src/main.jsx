import ConnectionStatus from './components/ConnectionStatus';
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { ContentProvider } from './content/ContentProvider';
import './styles/ManagedContent.css';
import './styles/TalentExam.css';
import './styles/ServiceNotice.css';
import './styles/Navbar.css';
import './styles/Footer.css';
import './styles/Homepage.css';
import './styles/Results.css';
import './styles/AboutUs.css';
import './styles/ContactUs.css';
import './styles/Faculty.css';

// The original App already includes BrowserRouter.
createRoot(document.getElementById('root')).render(<ContentProvider><App /><ConnectionStatus/></ContentProvider>);
