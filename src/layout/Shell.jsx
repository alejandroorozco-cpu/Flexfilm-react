import { useState } from 'react';
import Sidebar from './Sidebar.jsx';
import Topbar from './Topbar.jsx';
export default function Shell({ search, children }) {
  const [open, setOpen] = useState(false);
  return (<div id="shell"><Sidebar open={open} onClose={() => setOpen(false)} /><div id="main"><Topbar onMenu={() => setOpen(o => !o)} search={search} /><div id="content">{children}</div></div></div>);
}