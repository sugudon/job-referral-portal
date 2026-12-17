import { useEffect, useState } from 'react'

import {  BriefcaseBusiness, Users, Send, LayoutDashboard, Search, MapPin, Plus, ArrowRight, X, Icon } from "lucide-react"
import './App.css'

const API = "http://localhost:3001/api"

type Job = {
  id: number
  title: string
  location: string
  company: string
  skills: string[]
}

type Candidate = {
  id: number
  name: string
  email: string
  skills: string[]
  score: number
  matchedSkills: string[]
  missingSkills: string[]
  status: string
}

function App() {
  
  const [page, setPage] = useState('jobs')
  const [jobs, setJobs] = useState<Job[]>([])
  const [referrals, setReferrals] = useState<any[]>([])
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [selectedJob, setSelectedJob] = useState("")
  const [showForm, setShowForm] = useState(false)
  const [formJob, setFormJob] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const [form, setForm] = useState({
    name: "",
    email: "",
    profileSummary: "",
    skills: ""
  })


  async function loadJobs() {
    const response = await fetch(`${API}/jobs`)
    if (!response.ok) throw new Error("Failed to fetch jobs")
    const data = await response.json()
    setJobs(data)
  }

  async function loadReferrals() {
    const response = await fetch(`${API}/referrals`)
    if (!response.ok) throw new Error("Failed to fetch referrals")
    const data = await response.json()
    setReferrals(data)
  }

  async function loadCandidates(jobId: string) {
    if (!jobId) return
    setLoading(true)
    try {
      const response = await fetch(`${API}/jobs/${jobId}/candidates`)
      if (!response.ok) throw new Error("Failed to fetch candidates")
      const data = await response.json()
      setCandidates(data)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    Promise.all([loadJobs(), loadReferrals()]).catch((err) => setError(err.message))
  }, [])

  useEffect(() => {
    if (selectedJob) {
      loadCandidates(selectedJob)
    }
  }, [selectedJob])

  async function submitReferral(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const response = await fetch(`${API}/referrals`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          jobId: formJob,
          name: form.name,
          email: form.email,
          profileSummary: form.profileSummary,
          skills: form.skills.split(",").map(skill => skill.trim()).filter(Boolean)
        })
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || "Failed to submit referral")
      setForm({ name: "", email: "", profileSummary: "", skills: "" })
      setFormJob("")
      setShowForm(false)
      await loadReferrals()

      if (selectedJob === formJob) {
        await loadCandidates(formJob)
      }

      alert("Referral submitted successfully!")

    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function openReferral(jobId: string) {
    setFormJob(jobId)
    setShowForm(true)
    setError("")
  }

  const nav = [
    { name: "Jobs", key: "jobs", icon: <BriefcaseBusiness size={20} /> },
    { name: "Candidate Matching", key: "candidates", icon: <Users size={20} /> },
    { name: "My Referrals", key: "referrals", icon: <Send size={20} /> },
  ]

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>JobConnect<span>.</span></h2>
        <p className="menu-label">MENU</p>

        {
          nav.map(item => (
            <button
              key={item.key}
              className={page === item.key ? "nav active" : "nav"}
              onClick={() => setPage(item.key)}
            >
              {item.icon}
              <span>{item.name}</span>
            </button>
          ))
        }

        <div className="sidebar-footer">
          <div className="avatar">JD</div>
          <div>
            <strong>John Doe</strong>
            <small>Logged-in user</small>
          </div>
        </div>
      </aside>

      <main className="main-content">

        { error && <div className="error">{error}</div> }

        { page === "jobs" && (
          <div className="jobs-page">
            <h3>Available Jobs</h3>
            <div className="job-grid">
              {jobs.map(job => (
                <div key={job.id} className="job-card">
                    <h4>{job.title}</h4>
                    <p className='company'>{job.company}</p>
                    <p className="location"><MapPin size={16} /> {job.location}</p>
                    <div className="skills">
                      {job.skills.map(skill => (
                        <span key={skill} className="skill">{skill}</span>
                      ))}
                    </div>
                    <button onClick={() => openReferral(job.id.toString())}>
                      <Plus size={16} /> Refer Candidate
                    </button>
                    <button onClick={() => {
                      setSelectedJob(job.id.toString())
                      setPage("candidates")
                    }}>
                      <Search size={16} /> View Candidates
                    </button> 
                  </div>
              ))}
            </div>

          
          </div>
        )}


        { page === "candidates" && (
          <div className="candidates-page">
            <h3>Candidates for Job ID: {selectedJob}</h3>
            {loading ? (
              <p>Loading candidates...</p>
            ) : (
              <div className="candidate-grid">
                {candidates.map(candidate => (
                  <div key={candidate.id} className="candidate-card">
                    <h4>{candidate.name}</h4>
                    <p>Email: {candidate.email}</p>
                    <p>Score: {candidate.score}</p>
                    <div className="skills">
                      <strong>Matched Skills:</strong>
                      {candidate.matchedSkills.map(skill => (
                        <span key={skill} className="skill matched">{skill}</span>
                      ))}
                      <strong>Missing Skills:</strong>
                      {candidate.missingSkills.map(skill => (
                        <span key={skill} className="skill missing">{skill}</span>
                      ))}
                    </div>
                    <p>Status: {candidate.status}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        { page === "referrals" && (
          <div className="referrals-page">
            <h3>My Referrals</h3>
            <div className="referral-grid">
              {referrals.map(referral => (
                <div key={referral.id} className="referral-card">
                  <h4>{referral.name}</h4>
                  <p>Email: {referral.email}</p>
                  <p>Job ID: {referral.jobId}</p>
                  <p>Status: {referral.status}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        { showForm && (
          <div className="modal">
            <div className="modal-content">
              <button className="close-btn" onClick={() => setShowForm(false)}><X size={20} /></button>
              <h3>Refer a Candidate</h3>
              <form onSubmit={submitReferral}>
                <label>
                  Job:
                  <select value={formJob} onChange={(e) => setFormJob(e.target.value)} required>
                    <option value="">Select a job</option>
                    {jobs.map(job => (
                      <option key={job.id} value={job.id}>{job.title}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Name:
                  <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                </label>
                <label>
                  Email:
                  <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                </label>
                <label>
                  Profile Summary:
                  <textarea value={form.profileSummary} onChange={(e) => setForm({ ...form, profileSummary: e.target.value })} required />
                </label>
                <label>
                  Skills (comma-separated):
                  <input type="text" value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} required />
                </label>
                <button type="submit" disabled={loading}>{loading ? "Submitting..." : "Submit Referral"}</button>
              </form>
            </div>
          </div>
        )}

      </main>
        
    </div>
  )
}

export default App
