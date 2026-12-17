const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());


const currentUser = {
    id: "user-1",
    name: "John Doe",
}

const jobs = [
    {
        id: "job-1",
        title: "Software Engineer",
        company: "TechCorp",
        location: "San Francisco, CA",
        skills: ["JavaScript", "Node.js", "React"],
    },
    {
        id: "job-2",
        title: "Data Scientist",
        company: "DataWorks",
        location: "New York, NY",
        skills: ["Python", "Machine Learning", "Statistics"],
    },
    {
        id: "job-3",
        title: "Product Manager",
        company: "InnovateX",
        location: "Austin, TX",
        skills: ["Leadership", "Communication", "Agile"],
    },
];

const candidates = [
    {
        id: "candidate-1",
        name: "Alice Smith",
        email: "alice@example.com",
        skills: ["JavaScript", "React", "Node.js"],
    },
    {
        id: "candidate-2",
        name: "Bob Johnson",
        email: "bob@example.com",
        skills: ["Python", "Machine Learning", "Data Analysis"],
    },
    {
        id: "candidate-3",
        name: "Charlie Brown",
        email: "charlie@example.com",
        skills: ["Leadership", "Communication", "Agile"],
    },
];

const referrals = [];

function calculatematch(job, candidate) {
    const required = job.skills.map(skill => skill.toLowerCase());
    const candidateSkills = candidate.skills.map(skill => skill.toLowerCase());
    const matchedSkills = required.filter(skill => candidateSkills.includes(skill));
    const missingSkills = required.filter(skill => !candidateSkills.includes(skill));
    const score = Math.round((matchedSkills.length / required.length) * 100);
    return { matchedSkills, missingSkills, score };
}

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});

app.get('/api/jobs', (req, res) => {
    res.json(jobs);
});

app.post('/api/referrals', (req, res) => {
    const { jobId, name, email, profileSummary, skills } = req.body;

    if (!jobId || !name || !email || !skills.length) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    const job = jobs.find(job => job.id === jobId);
    if (!job) {
        return res.status(404).json({ error: 'Job not found' });
    }

    const candidate = {
        id: `candidate-${candidates.length + 1}`,
        name,
        email,
        profileSummary: profileSummary || '',
        skills,
    };

    candidates.push(candidate);

    const referral = {
        id: `referral-${referrals.length + 1}`,
        userId: currentUser.id,
        jobId,
        candidateId: candidate.id,
        status: 'pending',
        createdAt: new Date().toISOString(),
    };

    referrals.push(referral);

    res.status(201).json({ message: 'Referral submitted successfully', referral, candidate });
});

app.get("/api/jobs/:jobId/candidates", (req, res) => {
    const { jobId } = req.params;
    const job = jobs.find(job => job.id === jobId);
    if (!job) {
        return res.status(404).json({ error: 'Job not found' });
    }

    const result = referrals
        .filter(referral => referral.jobId === jobId)
        .map(referral => {
            const candidate = candidates.find(c => c.id === referral.candidateId);

            if (!candidate) {
                return null;
            }

            return {
                ...candidate,
                referralId: referral.id,
                status: referral.status,
                ...calculatematch(job, candidate),
            };
        })
        .filter(Boolean) // Filter out null values
        .sort((a, b) => b.score - a.score); // Sort by score descending

    res.json(result);
});


app.get("/api/referrals", (req, res) => {
    const result = referrals.filter(referral => referral.userId === currentUser.id)
        .map(referral => ({
            ...referral,
            job: jobs.find(job => job.id === referral.jobId),
            candidate: candidates.find(candidate => candidate.id === referral.candidateId),
        }));
    res.json(result);
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});