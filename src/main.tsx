import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import "./index.css";
import PublicShell from "./PublicShell";
import ReviewIndex from "./components/RecruitmentDesign/pages/ReviewIndex";
import StyleGuide from "./components/RecruitmentDesign/pages/StyleGuide";
import Dashboard from "./components/RecruitmentDesign/pages/Dashboard";
import { OpeningsList, OpeningDetail } from "./components/RecruitmentDesign/pages/Openings";
import { CandidatesList, CandidateProfile } from "./components/RecruitmentDesign/pages/Candidates";
import { InterviewsList, InterviewDetail, FeedbackScorecard, GroupDiscussions } from "./components/RecruitmentDesign/pages/Interviews";
import Screening from "./components/RecruitmentDesign/pages/Screening";
import { RequisitionsList, RaiseRequisition, RequisitionDetail } from "./components/RecruitmentDesign/pages/Requisitions";
import Approvals from "./components/RecruitmentDesign/pages/Approvals";
import { OffersList, OfferDetail, CreateOffer } from "./components/RecruitmentDesign/pages/Offers";
import { NewHires, Referrals, InternalJobs } from "./components/RecruitmentDesign/pages/Misc";
import { FormsIndex, FormPage } from "./components/RecruitmentDesign/pages/Forms";

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/webapp/recruitment-design/index" replace />} />
        <Route path="/webapp/recruitment-design" element={<PublicShell />}>
          <Route index element={<Navigate to="/webapp/recruitment-design/dashboard" replace />} />
          <Route path="index" element={<ReviewIndex />} />
          <Route path="style-guide" element={<StyleGuide />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="openings" element={<OpeningsList />} />
          <Route path="openings/:id" element={<OpeningDetail />} />
          <Route path="candidates" element={<CandidatesList />} />
          <Route path="candidates/:id" element={<CandidateProfile />} />
          <Route path="interviews" element={<InterviewsList />} />
          <Route path="interviews/group-discussions" element={<GroupDiscussions />} />
          <Route path="interviews/:id" element={<InterviewDetail />} />
          <Route path="interviews/:id/feedback" element={<FeedbackScorecard />} />
          <Route path="screening" element={<Screening />} />
          <Route path="requisitions" element={<RequisitionsList />} />
          <Route path="requisitions/new" element={<RaiseRequisition />} />
          <Route path="requisitions/:id" element={<RequisitionDetail />} />
          <Route path="approvals" element={<Approvals />} />
          <Route path="offers" element={<OffersList />} />
          <Route path="offers/new" element={<CreateOffer />} />
          <Route path="offers/:id" element={<OfferDetail />} />
          <Route path="new-hires" element={<NewHires />} />
          <Route path="referrals" element={<Referrals />} />
          <Route path="internal-jobs" element={<InternalJobs />} />
          <Route path="forms" element={<FormsIndex />} />
          <Route path="forms/:slug" element={<FormPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/webapp/recruitment-design/index" replace />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
);
