import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import PageMetadata from "./components/site/PageMetadata";
import ScrollManager from "./components/site/ScrollManager";
import HomePage from "./pages/HomePage";
import ResearchPage from "./pages/ResearchPage";
import WorkPage from "./pages/WorkPage";
import AboutPage from "./pages/AboutPage";
import ProjectsPage from "./pages/ProjectsPage";
import BlogIndex from "./components/blog/BlogIndex";
import BlogPost from "./components/blog/BlogPost";

export default function App() {
  return (
    <Layout>
      <PageMetadata />
      <ScrollManager />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/research" element={<ResearchPage />} />
        <Route path="/work" element={<WorkPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/blog" element={<BlogIndex />} />
        <Route path="/blog/:slug" element={<BlogPost />} />
      </Routes>
    </Layout>
  );
}
