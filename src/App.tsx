import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import ScrollManager from "./components/site/ScrollManager";
import HomePage from "./pages/HomePage";
import ProjectsPage from "./pages/ProjectsPage";
import BlogIndex from "./components/blog/BlogIndex";
import BlogPost from "./components/blog/BlogPost";

export default function App() {
  return (
    <Layout>
      <ScrollManager />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/blog" element={<BlogIndex />} />
        <Route path="/blog/:slug" element={<BlogPost />} />
      </Routes>
    </Layout>
  );
}
