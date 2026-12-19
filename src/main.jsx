import React from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import DashboardLayout from "./layouts/dashboard/index.js";
import Home from "./components/Home.jsx";
import ArticleCreate from "./components/article/ArticleCreate.jsx";
import ArticleCreateByList from "./components/article/ArticleCreateByList.jsx";
import Article from "./components/article/Article.jsx";
import Articles from "./components/article/Articles.jsx";
import TypeCreate from "./components/type/TypeCreate.jsx";
import Type from "./components/type/Type.jsx";
import Types from "./components/type/Types.jsx";
import Sitemap from "./components/sitemap/Sitemap.jsx";
import Sitemaps from "./components/sitemap/Sitemaps.jsx";
import Profile from "./components/Profile.jsx";
import BoardUser from "./components/BoardUser.jsx";
import EditUser from "./components/EditUser.jsx";
import BoardModerator from "./components/BoardModerator.jsx";
import BoardAdmin from "./components/BoardAdmin.jsx";
import Login from "./components/Login.jsx";
import ScrollToTop from "./designComponents/scroll-to-top/index.js";
import RequireAuth from "./components/RequireAuth.jsx";
import AxiosAuthBridge from "./components/AxiosAuthBridge.jsx";
import ThemeProvider from "./theme/index.jsx";
import "bootstrap/dist/css/bootstrap.min.css";
import Messages from "./components/contact/Messages.jsx";
import Export from "./components/export/Export.jsx";
import KeywordLinks from "./components/keywordlink/KeywordLinks.jsx";
import Hubs from "./components/hub/Hubs.jsx";
import Hub from "./components/hub/Hub.jsx";
import Glossary from "./components/glossary/Glossary.jsx";

createRoot(document.getElementById("root")).render(
  <BrowserRouter basename={import.meta.env.VITE_APP_BASENAME}>
    <ThemeProvider>
      <ScrollToTop />
      <AxiosAuthBridge>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<RequireAuth />}>
            <Route path="/" element={<DashboardLayout />}>
              <Route path="/home" element={<Home />} />
              <Route path="/article/create" element={<ArticleCreate />} />
              <Route path="/article/createByList" element={<ArticleCreateByList />} />
              <Route path="/article/:id" element={<Article />} />
              <Route path="/articles/:type" element={<Articles />} />
              <Route path="/articles" element={<Articles />} />
              <Route path="/messages" element={<Messages />} />
              <Route path="/keyword-links" element={<KeywordLinks />} />
              <Route path="/export" element={<Export />} />
              <Route path="/type/create" element={<TypeCreate />} />
              <Route path="/type/:id" element={<Type />} />
              <Route path="/types" element={<Types />} />
              <Route path="/hubs" element={<Hubs />} />
              <Route path="/hub/create" element={<Hub key="create" />} />
              <Route path="/hub/:id" element={<Hub />} />
              <Route path="/glossary" element={<Glossary />} />
              <Route path="/sitemap/create" element={<Sitemap />} />
              <Route path="/sitemap/:id" element={<Sitemap />} />
              <Route path="/sitemaps" element={<Sitemaps />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/user" element={<BoardUser />} />
              <Route path="/user/:id" element={<EditUser />} />
              <Route path="/mod" element={<BoardModerator />} />
              <Route path="/admin" element={<BoardAdmin />} />
            </Route>
          </Route>
        </Routes>
      </AxiosAuthBridge>
    </ThemeProvider>
  </BrowserRouter>
);
