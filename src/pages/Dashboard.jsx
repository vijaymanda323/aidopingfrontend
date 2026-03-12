import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Search, Activity, AlertTriangle, ShieldCheck, Beaker, CheckCircle2, FileText, Lightbulb, MessageSquare, X, Send, Users, User, ClipboardList } from 'lucide-react';

const Dashboard = () => {
    const { user, role, token, logout } = useAuth();
    const navigate = useNavigate();

    const [searchQuery, setSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isPredicting, setIsPredicting] = useState(false);
    const [activeTab, setActiveTab] = useState('details'); // 'details', 'sideEffects', 'interactions'
    const [drugDetails, setDrugDetails] = useState(null);
    const [predictionResult, setPredictionResult] = useState(null);
    const [showShapImage, setShowShapImage] = useState(false);
    const [error, setError] = useState('');

    // Awareness state
    const [awarenessQuery, setAwarenessQuery] = useState('');
    const [isAwarenessLoading, setIsAwarenessLoading] = useState(false);
    const [awarenessResult, setAwarenessResult] = useState(null);
    const [awarenessError, setAwarenessError] = useState('');

    // Chatbot state
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [chatMessages, setChatMessages] = useState([
        { role: 'bot', text: 'Hi! Tell me your symptoms and I can recommend some supplements or drugs.' }
    ]);
    const [chatInput, setChatInput] = useState('');
    const [isChatLoading, setIsChatLoading] = useState(false);

    // Wound Analysis state
    const [woundImage, setWoundImage] = useState(null);
    const [woundImagePreview, setWoundImagePreview] = useState(null);
    const [woundTitle, setWoundTitle] = useState('');
    const [isWoundAnalyzing, setIsWoundAnalyzing] = useState(false);
    const [woundAnalysisResult, setWoundAnalysisResult] = useState(null);
    const [woundError, setWoundError] = useState('');
    const [pastWoundResults, setPastWoundResults] = useState([]);
    const [isPastResultsLoading, setIsPastResultsLoading] = useState(false);
    const [showPastResultsModal, setShowPastResultsModal] = useState(false);

    // Quiz state
    const [quizQuestions, setQuizQuestions] = useState([]);
    const [userAnswers, setUserAnswers] = useState([]);
    const [correctAnswersKey, setCorrectAnswersKey] = useState([]);
    const [isQuizLoading, setIsQuizLoading] = useState(false);
    const [isQuizSubmitting, setIsQuizSubmitting] = useState(false);
    const [quizScore, setQuizScore] = useState(null);
    const [showQuiz, setShowQuiz] = useState(false);
    const [quizError, setQuizError] = useState('');
    const [allQuizScores, setAllQuizScores] = useState([]);
    const [isScoresLoading, setIsScoresLoading] = useState(false);
    const [showScoresList, setShowScoresList] = useState(false);

    // Admin state
    const [adminUsers, setAdminUsers] = useState([]);
    const [selectedAdminUser, setSelectedAdminUser] = useState(null);
    const [isAdminLoading, setIsAdminLoading] = useState(false);
    const [showUserDetailModal, setShowUserDetailModal] = useState(false);
    const [adminError, setAdminError] = useState('');

    // Feedback state
    const [feedbackText, setFeedbackText] = useState('');
    const [isFeedbackSubmitting, setIsFeedbackSubmitting] = useState(false);
    const [feedbackError, setFeedbackError] = useState('');
    const [feedbackSuccess, setFeedbackSuccess] = useState('');

    // User side feedback
    const [userFeedbackItems, setUserFeedbackItems] = useState([]);
    const [isUserFeedbackLoading, setIsUserFeedbackLoading] = useState(false);
    const [userFeedbackError, setUserFeedbackError] = useState('');
    const [showFeedbackModal, setShowFeedbackModal] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    useEffect(() => {
        if (role === 'admin') {
            handleFetchAdminUsers();
        } else if (role === 'user') {
            handleFetchUserFeedback();
        }
    }, [role]);

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!searchQuery.trim()) return;

        setIsLoading(true);
        setError('');
        setDrugDetails(null);
        setPredictionResult(null);
        setShowShapImage(false);

        try {
            // 1. Fetch drug details
            const detailsResponse = await fetch(`/api/drug/${encodeURIComponent(searchQuery)}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (!detailsResponse.ok) {
                if (detailsResponse.status === 401) {
                    logout();
                    navigate('/login');
                    throw new Error('Session expired. Please log in again.');
                }
                throw new Error('Drug not found or error fetching details.');
            }
            const detailsData = await detailsResponse.json();
            setDrugDetails(detailsData);
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handlePredict = async () => {
        if (!drugDetails) return;

        setIsPredicting(true);
        setError('');

        try {
            // 2. Fetch prediction using detailsData
            const predictPayload = {
                Ingredient_Name: drugDetails.Ingredient_Name || "Unknown",
                Toxicity_Level: drugDetails.Toxicity_Level || "Unknown",
                Usage_in_Supplements: drugDetails.Usage_in_Supplements || "Unknown",
                Health_Effects: drugDetails.Health_Effects || "Unknown",
                Banned_Status: drugDetails.Banned_Status || "Unknown",
                Natural_vs_Synthetic: drugDetails.Natural_vs_Synthetic || "Unknown",
                Side_Effects: drugDetails.Side_Effects || "Unknown",
                Regulatory_Approval: drugDetails.Regulatory_Approval || "Unknown"
            };

            const predictResponse = await fetch('/api/predict', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(predictPayload)
            });

            if (!predictResponse.ok) {
                if (predictResponse.status === 401) {
                    logout();
                    navigate('/login');
                    throw new Error('Session expired. Please log in again.');
                }
                throw new Error('Prediction API failed.');
            }

            const predictData = await predictResponse.json();
            setPredictionResult(predictData);
        } catch (err) {
            setError(err.message);
        } finally {
            setIsPredicting(false);
        }
    };

    const handleAwarenessSearch = async (e) => {
        e.preventDefault();
        if (!awarenessQuery.trim()) return;

        setIsAwarenessLoading(true);
        setAwarenessError('');
        setAwarenessResult(null);

        try {
            const payload = { drug_name: awarenessQuery };

            let awarenessResponse;
            // First try POST as is standard for sending JSON bodies in FastAPI
            awarenessResponse = await fetch('/api/awareness', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (!awarenessResponse.ok) {
                // If POST is not allowed (405) or not found (404), maybe it's a GET with path or query param
                if (awarenessResponse.status === 405 || awarenessResponse.status === 404) {
                    awarenessResponse = await fetch(`/api/awareness/${encodeURIComponent(awarenessQuery)}`, {
                        method: 'GET',
                        headers: {
                            'Authorization': `Bearer ${token}`
                        }
                    });

                    if (!awarenessResponse.ok && (awarenessResponse.status === 404 || awarenessResponse.status === 405)) {
                        awarenessResponse = await fetch(`/api/awareness?drug_name=${encodeURIComponent(awarenessQuery)}`, {
                            method: 'GET',
                            headers: { 'Authorization': `Bearer ${token}` }
                        });
                    }
                }
            }

            if (!awarenessResponse.ok) {
                throw new Error('Failed to get awareness information.');
            }

            const data = await awarenessResponse.json();
            setAwarenessResult(data);
        } catch (err) {
            setAwarenessError(err.message);
        } finally {
            setIsAwarenessLoading(false);
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!chatInput.trim()) return;

        const userMsg = chatInput.trim();
        setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);
        setChatInput('');
        setIsChatLoading(true);

        try {
            const response = await fetch('/api/chatbot', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ symptoms: userMsg })
            });

            if (!response.ok) {
                if (response.status === 401) {
                    logout();
                    navigate('/login');
                    throw new Error('Session expired.');
                }
                throw new Error('Chatbot failed to respond.');
            }

            const data = await response.json();
            setChatMessages(prev => [...prev, { role: 'bot', text: data.recommendation }]);
        } catch (err) {
            setChatMessages(prev => [...prev, { role: 'bot', text: "Sorry, I couldn't process that request right now." }]);
        } finally {
            setIsChatLoading(false);
        }
    };

    const handleWoundImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setWoundImage(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setWoundImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleWoundAnalysis = async (e) => {
        e.preventDefault();
        if (!woundImage) {
            setWoundError('Please select an image first.');
            return;
        }

        setIsWoundAnalyzing(true);
        setWoundError('');
        setWoundAnalysisResult(null);

        try {
            const formData = new FormData();
            formData.append('image', woundImage);
            formData.append('title', woundTitle || 'Unnamed Wound');

            const response = await fetch('/api/users/analyze_wound', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });

            if (!response.ok) {
                if (response.status === 401) {
                    logout();
                    navigate('/login');
                    throw new Error('Session expired.');
                }
                throw new Error('Wound analysis failed.');
            }

            const data = await response.json();
            setWoundAnalysisResult(data);
        } catch (err) {
            setWoundError(err.message);
        }
    };

    const handleViewPastWoundResults = async () => {
        setIsPastResultsLoading(true);
        setWoundError('');
        try {
            const response = await fetch('/api/users/view_wound_results', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                if (response.status === 401) {
                    logout();
                    navigate('/login');
                    throw new Error('Session expired.');
                }
                throw new Error('Failed to fetch past results.');
            }

            const data = await response.json();
            setPastWoundResults(data.user_view_wound_results || []);
            setShowPastResultsModal(true);
        } catch (err) {
            setWoundError(err.message);
        } finally {
            setIsPastResultsLoading(false);
        }
    };

    const handleFetchQuiz = async () => {
        setIsQuizLoading(true);
        setQuizError('');
        setQuizScore(null);
        setShowQuiz(false);
        try {
            const response = await fetch('/api/users/quiz', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                if (response.status === 401) {
                    logout();
                    navigate('/login');
                    throw new Error('Session expired.');
                }
                throw new Error('Failed to fetch quiz.');
            }

            const data = await response.json();
            console.log('Quiz data received:', data);

            let rawQuestions = data;
            // If the backend returns a string (potentially with markdown), extract the JSON
            if (typeof data === 'string') {
                try {
                    // Try to extract the first JSON array found in the string
                    const arrayMatch = data.match(/\[\s*\{[\s\S]*?\}\s*\]/);
                    if (arrayMatch) {
                        rawQuestions = JSON.parse(arrayMatch[0]);
                    } else {
                        // Try to extract content between ```json and ```
                        const jsonMatch = data.match(/```json\s*([\s\S]*?)\s*```/);
                        if (jsonMatch) {
                            rawQuestions = JSON.parse(jsonMatch[1]);
                        }
                    }
                } catch (e) {
                    console.error('Failed to parse markdown JSON:', e);
                }
            }

            // Ensure we have an array
            const questions = Array.isArray(rawQuestions) ? rawQuestions : (rawQuestions.questions || rawQuestions.quiz || []);

            if (questions.length === 0) {
                console.error('Empty questions received. Data:', data);
                throw new Error(`No quiz questions available. Please try again. Raw data received: ${typeof data === 'string' ? data.substring(0, 100) + '...' : 'Invalid format'}`);
            }

            setQuizQuestions(questions);
            setUserAnswers(new Array(questions.length).fill(''));

            const correctKey = questions.map(q => q.correct_answer);
            setCorrectAnswersKey(correctKey);
            setShowQuiz(true);
        } catch (err) {
            console.error('Quiz fetch error:', err);
            setQuizError(err.message);
        } finally {
            setIsQuizLoading(false);
        }
    };

    const handleAnswerSelection = (questionIndex, option) => {
        const newAnswers = [...userAnswers];
        newAnswers[questionIndex] = option;
        setUserAnswers(newAnswers);
    };

    const handleSubmitQuiz = async () => {
        // Check if all questions are answered
        if (userAnswers.some(ans => ans === '')) {
            setQuizError('Please answer all questions before submitting.');
            return;
        }

        setIsQuizSubmitting(true);
        setQuizError('');
        try {
            const response = await fetch('/api/users/submit_quiz', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    answers: userAnswers,
                    correct: correctAnswersKey
                })
            });

            if (!response.ok) {
                if (response.status === 401) {
                    logout();
                    navigate('/login');
                    throw new Error('Session expired.');
                }
                throw new Error('Failed to submit quiz.');
            }

            const data = await response.json();
            setQuizScore(data.score || data.result || data);
            setShowQuiz(false); // Hide questions after submission to show score
            // Refresh scores if list is already open
            if (showScoresList) handleViewScores();
        } catch (err) {
            setQuizError(err.message);
        } finally {
            setIsQuizSubmitting(false);
        }
    };

    const handleViewScores = async () => {
        setIsScoresLoading(true);
        setQuizError('');
        try {
            const response = await fetch('/api/users/view_score', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                if (response.status === 401) {
                    logout();
                    navigate('/login');
                    throw new Error('Session expired.');
                }
                throw new Error('Failed to fetch scores.');
            }

            const data = await response.json();
            setAllQuizScores(data.all_quiz_scores || []);
            setShowScoresList(true);
        } catch (err) {
            setQuizError(err.message);
        } finally {
            setIsScoresLoading(false);
        }
    };

    const handleFetchAdminUsers = async () => {
        setIsAdminLoading(true);
        setAdminError('');
        try {
            const response = await fetch('/api/admin/view_users', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                if (response.status === 401) {
                    logout();
                    navigate('/login');
                    throw new Error('Session expired.');
                }
                throw new Error('Failed to fetch users.');
            }

            const data = await response.json();
            setAdminUsers(Array.isArray(data) ? data : []);
        } catch (err) {
            setAdminError(err.message);
        } finally {
            setIsAdminLoading(false);
        }
    };

    const handleSendFeedback = async (e) => {
        e.preventDefault();
        if (!feedbackText.trim() || !selectedAdminUser) return;

        setIsFeedbackSubmitting(true);
        setFeedbackError('');
        setFeedbackSuccess('');

        try {
            const response = await fetch(`/api/feedback/${encodeURIComponent(selectedAdminUser.email)}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    admin_email: user.email,
                    user_email: selectedAdminUser.email,
                    feedback: feedbackText
                })
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.detail || errorData.message || 'Failed to send feedback.');
            }

            setFeedbackSuccess('Feedback sent successfully!');
            setFeedbackText('');
            // Clear success message after 3 seconds
            setTimeout(() => setFeedbackSuccess(''), 3000);
        } catch (err) {
            setFeedbackError(err.message);
        } finally {
            setIsFeedbackSubmitting(false);
        }
    };

    const handleFetchUserFeedback = async () => {
        if (!user || role !== 'user') return;
        setIsUserFeedbackLoading(true);
        setUserFeedbackError('');
        try {
            const response = await fetch(`/api/feedback/users/${encodeURIComponent(user.email)}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch feedback.');
            }

            const data = await response.json();
            setUserFeedbackItems(Array.isArray(data) ? data : []);
        } catch (err) {
            setUserFeedbackError(err.message);
        } finally {
            setIsUserFeedbackLoading(false);
        }
    };

    if (!user || !token) {
        return (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'black' }}>
                <h2>Access Denied</h2>
                <p>You must be logged in to view this page.</p>
                <button onClick={() => navigate('/login')} className="auth-button" style={{ marginTop: '1rem', width: 'auto', padding: '0.75rem 2rem' }}>Go to Login</button>
            </div>
        );
    }

    // Determine the text for the prediction
    const getPredictionText = (result) => {
        if (!result) return 'N/A';
        return result.prediction || result.Prediction || result.predicted_class || result.label || result.prediction_class || String(result);
    };

    const getConfidenceScore = (result) => {
        if (!result || typeof result !== 'object') return null;
        return result.confidence_score || result.score || result.confidence || result.accuracy || result.Confidence_Score || result.Confidence || null;
    };

    const getPredictionObj = () => typeof predictionResult === 'object' ? predictionResult : null;

    const getPredictionImage = (result) => {
        if (!result) return null;

        // If it's a string, it might be the URL itself
        if (typeof result === 'string') {
            if (result.startsWith('data:image/') || result.startsWith('http')) return result;
            if (result.length > 100) return `data:image/png;base64,${result}`; // Assume base64 if long
            return null;
        }

        if (typeof result !== 'object') return null;

        const imageUrl = result.image_url || result.plot_url || result.visual_data || result.image || result.base64_url || result.plot || result.shap_feature_image;

        if (!imageUrl) return null;

        // Handle case where base64 string is returned without prefix
        if (typeof imageUrl === 'string' && !imageUrl.startsWith('data:image/') && !imageUrl.startsWith('http') && imageUrl.length > 100) {
            return `data:image/png;base64,${imageUrl}`;
        }

        return imageUrl;
    };

    return (
        <div style={{ minHeight: '100vh', padding: '2rem', backgroundColor: '#f8f9fa', color: '#111827', fontFamily: "'Outfit', sans-serif" }}>
            <div style={{ width: '100%', margin: '0 auto' }}>

                {role === 'admin' ? (
                    <>
                        {/* Admin Header Section */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', padding: '0 1rem' }}>
                            <div>
                                <h1 style={{ fontSize: '3rem', fontWeight: 900, margin: '0 0 0.5rem 0', color: '#1e1b4b', letterSpacing: '-0.025em' }}>AI doping system</h1>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#4f46e5', fontSize: '1.25rem', fontWeight: 700 }}>
                                    <ShieldCheck size={24} />
                                    <span>Welcome, admin {user.name}</span>
                                </div>
                            </div>
                            <button
                                onClick={handleLogout}
                                style={{ padding: '0.65rem 2rem', background: '#e15b64', color: 'white', border: 'none', borderRadius: '999px', cursor: 'pointer', fontWeight: 700, fontSize: '1rem', transition: 'all 0.2s', boxShadow: '0 4px 6px -1px rgba(225, 91, 100, 0.3)' }}
                            >
                                Logout
                            </button>
                        </div>

                        {/* Main Content Area */}
                        <div style={{ background: '#ffffff', border: `1px solid #f1f5f9`, borderRadius: '24px', padding: '2.5rem', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.05)', position: 'relative', overflow: 'hidden' }}>
                            <div style={{ position: 'relative', zIndex: 1 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2.5rem' }}>
                                    <div style={{ background: '#eef2ff', padding: '0.75rem', borderRadius: '12px' }}>
                                        <Users size={28} color="#4f46e5" />
                                    </div>
                                    <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#1e293b', margin: 0 }}>Manage Users</h2>
                                </div>

                                {isAdminLoading ? (
                                    <div style={{ textAlign: 'center', padding: '4rem' }}>
                                        <Activity className="animate-spin" size={32} color="#4f46e5" />
                                        <p style={{ marginTop: '1rem', color: '#64748b' }}>Loading User Directory...</p>
                                    </div>
                                ) : adminError ? (
                                    <div style={{ padding: '2rem', background: '#fef2f2', borderRadius: '16px', color: '#dc2626', border: '1px solid #fee2e2' }}>
                                        {adminError}
                                    </div>
                                ) : (
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                                        {adminUsers.map((item, idx) => (
                                            <div
                                                key={idx}
                                                onClick={() => { setSelectedAdminUser(item); setShowUserDetailModal(true); }}
                                                style={{
                                                    background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '20px',
                                                    padding: '1.5rem', cursor: 'pointer', transition: 'all 0.2s',
                                                    boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
                                                }}
                                                onMouseOver={(e) => { e.currentTarget.style.borderColor = '#4f46e5'; e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(79, 70, 229, 0.1)'; }}
                                                onMouseOut={(e) => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.02)'; }}
                                            >
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                                                    <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '999px', border: '1px solid #e2e8f0' }}>
                                                        <User size={24} color="#64748b" />
                                                    </div>
                                                    <div>
                                                        <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>{item.name}</h3>
                                                        <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>{item.email}</p>
                                                    </div>
                                                </div>

                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                                                    <div style={{ background: '#f1f5f9', padding: '0.75rem', borderRadius: '12px', textAlign: 'center' }}>
                                                        <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#475569' }}>{item.predictions?.length || 0}</div>
                                                        <div style={{ fontSize: '0.7rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700 }}>Predictions</div>
                                                    </div>
                                                    <div style={{ background: '#f1f5f9', padding: '0.75rem', borderRadius: '12px', textAlign: 'center' }}>
                                                        <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#475569' }}>{item.all_quiz_scores?.length || 0}</div>
                                                        <div style={{ fontSize: '0.7rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700 }}>Quiz Tries</div>
                                                    </div>
                                                </div>

                                                <div style={{ marginTop: '1.25rem', display: 'flex', justifyContent: 'center' }}>
                                                    <span style={{ color: '#4f46e5', fontWeight: 700, fontSize: '0.9rem' }}>View Full Profile &rarr;</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>


                    </>
                ) : (
                    <>
                        {/* User Header Section */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', padding: '0 1rem' }}>
                            <div>
                                <h1 style={{ fontSize: '2.5rem', fontWeight: 800, margin: '0 0 0.5rem 0', color: '#0f172a' }}>Welcome back, {user.name}</h1>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#334155', fontSize: '1.2rem', fontWeight: 500 }}>
                                    <span>{user.email}</span>
                                    <span style={{ background: '#eef2ff', color: '#4f46e5', padding: '0.2rem 0.75rem', borderRadius: '999px', fontSize: '0.85rem', fontWeight: 800, textTransform: 'uppercase' }}>
                                        {role}
                                    </span>
                                </div>
                                {role === 'user' && (
                                    <button
                                        onClick={() => setShowFeedbackModal(true)}
                                        style={{
                                            marginTop: '1rem', padding: '0.5rem 1.25rem',
                                            background: '#4f46e5', color: 'white',
                                            border: 'none', borderRadius: '12px',
                                            cursor: 'pointer', fontWeight: 700,
                                            fontSize: '0.85rem', display: 'flex',
                                            alignItems: 'center', gap: '0.5rem',
                                            boxShadow: '0 4px 6px -1px rgba(79, 70, 229, 0.2)',
                                            transition: 'all 0.2s'
                                        }}
                                        onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                                        onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                                    >
                                        <MessageSquare size={16} /> View Expert Feedback
                                    </button>
                                )}
                            </div>
                            <button
                                onClick={handleLogout}
                                style={{ padding: '0.5rem 1.5rem', background: '#e15b64', color: 'white', border: 'none', borderRadius: '999px', cursor: 'pointer', fontWeight: 600, fontSize: '0.95rem', transition: 'background 0.2s', boxShadow: '0 4px 6px -1px rgba(225, 91, 100, 0.2)' }}
                            >
                                Logout
                            </button>
                        </div>
                        {/* Main Content Area */}
                        <div style={{ background: '#ffffff', border: `1px solid #f1f5f9`, borderRadius: '24px', padding: '2.5rem', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.05)', position: 'relative', overflow: 'hidden' }}>

                            {/* Background Gradient Blob */}
                            <div style={{ position: 'absolute', top: 0, right: 0, width: '100%', height: '300px', background: 'linear-gradient(135deg, rgba(240, 253, 244, 0.5) 0%, rgba(224, 242, 254, 0.5) 100%)', zIndex: 0, borderRadius: '0 24px 0 0', opacity: 0.8, pointerEvents: 'none' }} />

                            <div style={{ position: 'relative', zIndex: 1 }}>

                                {/* New Awareness Module Container added above analyzer */}
                                <div style={{ background: '#f0fdf4', border: '1px solid #dcfce7', borderRadius: '24px', padding: '2rem', marginBottom: '4rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                                        <div style={{ background: 'transparent', padding: '0.2rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <Lightbulb size={28} color="#22c55e" strokeWidth={2.5} />
                                        </div>
                                        <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0, color: '#1e293b' }}>Get Awareness on Drugs / Supplements</h2>
                                    </div>

                                    <p style={{ fontSize: '1rem', color: '#475569', marginBottom: '1.5rem', maxWidth: '80%', lineHeight: '1.5' }}>
                                        Receive detailed information about drugs or supplements, including their uses, benefits, and potential side effects.
                                    </p>

                                    <form onSubmit={handleAwarenessSearch} style={{ display: 'flex', gap: '0' }}>
                                        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '999px', padding: '0.35rem 0.35rem 0.35rem 1.25rem', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', flex: 1, maxWidth: '650px' }}>
                                            <Search size={22} color="#94a3b8" />
                                            <input
                                                type="text"
                                                value={awarenessQuery}
                                                onChange={(e) => setAwarenessQuery(e.target.value)}
                                                placeholder="Enter the name of a supplement or drug to get awareness"
                                                style={{
                                                    flex: 1, padding: '0.65rem 1rem',
                                                    background: 'transparent', color: '#0f172a',
                                                    border: 'none',
                                                    fontSize: '0.95rem', outline: 'none'
                                                }}
                                            />
                                            <button
                                                type="submit"
                                                disabled={isAwarenessLoading}
                                                style={{
                                                    padding: '0.75rem 2rem', background: '#34d399', color: 'white',
                                                    border: 'none', borderRadius: '999px', fontWeight: 600, fontSize: '0.95rem',
                                                    cursor: isAwarenessLoading ? 'not-allowed' : 'pointer', opacity: isAwarenessLoading ? 0.8 : 1,
                                                    transition: 'all 0.2s',
                                                    boxShadow: '0 2px 4px rgba(52, 211, 153, 0.3)'
                                                }}
                                            >
                                                {isAwarenessLoading ? 'Fetching...' : 'Get Awareness'}
                                            </button>
                                        </div>
                                    </form>

                                    {awarenessError && (
                                        <div style={{ padding: '1rem', background: '#fef2f2', color: '#ef4444', borderRadius: '12px', marginTop: '1.5rem', border: '1px solid #fecaca', display: 'inline-block' }}>
                                            <AlertTriangle size={18} style={{ verticalAlign: 'middle', marginRight: '0.5rem' }} />
                                            {awarenessError}
                                        </div>
                                    )}

                                    {awarenessResult && (
                                        <div style={{ marginTop: '2rem', padding: '1.5rem', background: '#ffffff', border: '1px solid #dcfce7', borderRadius: '16px' }}>
                                            <h4 style={{ margin: '0 0 0.75rem 0', color: '#064e3b', fontSize: '1.1rem', fontWeight: 700 }}>{awarenessResult.drug_name || awarenessQuery}</h4>
                                            <p style={{ margin: 0, color: '#334155', lineHeight: '1.6', fontSize: '0.95rem' }}>
                                                {awarenessResult.awareness_summary || 'No summary available.'}
                                            </p>
                                        </div>
                                    )}
                                </div>

                                <div style={{
                                    background: 'radial-gradient(circle at 0% 0%, #f0f5ff 0%, transparent 60%), radial-gradient(circle at 100% 100%, #e6fff0 0%, transparent 60%), linear-gradient(135deg, #ffffff 0%, #f4fdf8 100%)',
                                    border: '1px solid #e2e8f0',
                                    borderRadius: '24px',
                                    padding: '2rem',
                                    boxShadow: '0 10px 15px -3px rgba(0,0,0,0.05)',
                                    position: 'relative',
                                    overflow: 'hidden'
                                }}>
                                    {/* SVG Decorative Waves to match the image */}
                                    <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0.4, pointerEvents: 'none', backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1440 320'%3E%3Cpath fill='%23dcfce7' fill-opacity='0.5' d='M0,192L48,197.3C96,203,192,213,288,208C384,203,480,181,576,170.7C672,160,768,160,864,170.7C960,181,1056,203,1152,202.7C1248,203,1344,181,1392,170.7L1440,160L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z'%3E%3C/path%3E%3Cpath fill='%23e0f2fe' fill-opacity='0.5' d='M0,64L60,85.3C120,107,240,149,360,149.3C480,149,600,107,720,101.3C840,96,960,128,1080,149.3C1200,171,1320,181,1380,186.7L1440,192L1440,0L1380,0C1320,0,1200,0,1080,0C960,0,840,0,720,0C600,0,480,0,360,0C240,0,120,0,60,0L0,0Z'%3E%3C/path%3E%3C/svg%3E")`, backgroundSize: 'cover', backgroundPosition: 'center', zIndex: 0 }} />

                                    <div style={{ position: 'relative', zIndex: 1 }}>
                                        <h2 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '1.5rem', color: '#1e293b' }}>Analyze Supplements / Drugs</h2>

                                        {/* Search Bar - Flex container to include side menus potentially */}
                                        <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start' }}>
                                            <div style={{ flex: 1 }}>
                                                <form onSubmit={handleSearch} style={{ position: 'relative', marginBottom: '0.75rem' }}>
                                                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '999px', padding: '0.35rem 0.35rem 0.35rem 1.25rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                                                        <Search size={22} color="#94a3b8" />
                                                        <input
                                                            type="text"
                                                            value={searchQuery}
                                                            onChange={(e) => setSearchQuery(e.target.value)}
                                                            placeholder="Creatine"
                                                            style={{
                                                                flex: 1, padding: '0.65rem 1rem',
                                                                background: 'transparent', color: '#0f172a',
                                                                border: 'none',
                                                                fontSize: '1rem', outline: 'none'
                                                            }}
                                                        />
                                                        <button
                                                            type="submit"
                                                            disabled={isLoading}
                                                            style={{
                                                                padding: '0.65rem 2.5rem', background: '#3b82f6', color: 'white',
                                                                border: 'none', borderRadius: '999px', fontWeight: 600, fontSize: '0.95rem',
                                                                cursor: isLoading ? 'not-allowed' : 'pointer', opacity: isLoading ? 0.8 : 1,
                                                                transition: 'all 0.2s',
                                                                boxShadow: '0 2px 4px rgba(59, 130, 246, 0.3)'
                                                            }}
                                                        >
                                                            {isLoading ? 'Searching...' : 'Analyze'}
                                                        </button>
                                                    </div>
                                                </form>
                                                <p style={{ fontSize: '0.9rem', color: '#64748b', margin: '0 0 2rem 0.5rem' }}>Enter the name of a suplement or drug to analyze its safety.</p>

                                                {error && (
                                                    <div style={{ padding: '1rem', background: '#fef2f2', color: '#ef4444', borderRadius: '12px', marginBottom: '2rem', border: '1px solid #fecaca' }}>
                                                        <AlertTriangle size={20} style={{ verticalAlign: 'middle', marginRight: '0.5rem' }} />
                                                        {error}
                                                    </div>
                                                )}

                                                {drugDetails && (
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

                                                        {/* AI Prediction Card */}
                                                        <div style={{ background: '#f0fdf4', border: '1px solid #dcfce7', borderRadius: '20px', padding: '1.5rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)' }}>
                                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid #dcfce7' }}>
                                                                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#064e3b', margin: 0 }}>AI Prediction</h3>

                                                                <button
                                                                    onClick={handlePredict}
                                                                    disabled={isPredicting || predictionResult !== null}
                                                                    style={{
                                                                        padding: '0.5rem 1.25rem', background: '#d1fae5', color: '#064e3b',
                                                                        border: 'none', borderRadius: '999px', fontWeight: 600, fontSize: '0.95rem',
                                                                        cursor: isPredicting || predictionResult ? 'not-allowed' : 'pointer',
                                                                        opacity: isPredicting ? 0.7 : 1,
                                                                        display: 'flex', alignItems: 'center', gap: '0.5rem'
                                                                    }}
                                                                >
                                                                    <Activity size={18} />
                                                                    {predictionResult ? 'Analyzed' : isPredicting ? 'Predicting...' : 'Predict'}
                                                                </button>
                                                            </div>

                                                            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(200px, 1fr) 2fr', gap: '2rem' }}>
                                                                <div>
                                                                    <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#064e3b', fontWeight: 700, letterSpacing: '0.05em', marginBottom: '1rem' }}>Prediction / Confidence Score</div>

                                                                    {predictionResult ? (
                                                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                                                {getPredictionText(predictionResult).toString().toLowerCase() === 'safe' ? (
                                                                                    <CheckCircle2 size={36} color="#10b981" fill="#d1fae5" />
                                                                                ) : (
                                                                                    <AlertTriangle size={36} color="#f59e0b" fill="#fef3c7" />
                                                                                )}
                                                                                <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#064e3b', textTransform: 'capitalize' }}>
                                                                                    {getPredictionText(predictionResult)}
                                                                                </div>
                                                                            </div>
                                                                            {getPredictionImage(predictionResult) && (
                                                                                <button
                                                                                    onClick={() => setShowShapImage(!showShapImage)}
                                                                                    style={{
                                                                                        alignSelf: 'flex-start',
                                                                                        marginLeft: '2.75rem',
                                                                                        marginTop: '0.5rem',
                                                                                        padding: '0.4rem 1rem',
                                                                                        background: showShapImage ? '#fecaca' : '#dcfce7',
                                                                                        color: showShapImage ? '#b91c1c' : '#15803d',
                                                                                        border: 'none',
                                                                                        borderRadius: '999px',
                                                                                        fontSize: '0.85rem',
                                                                                        fontWeight: 700,
                                                                                        cursor: 'pointer',
                                                                                        transition: 'all 0.2s',
                                                                                        display: 'flex',
                                                                                        alignItems: 'center',
                                                                                        gap: '0.4rem'
                                                                                    }}
                                                                                >
                                                                                    <Activity size={14} />
                                                                                    {showShapImage ? 'Hide SHAP Image' : 'Show SHAP Image'}
                                                                                </button>
                                                                            )}
                                                                            {getConfidenceScore(predictionResult) !== null ? (
                                                                                <div style={{ fontSize: '1.1rem', fontWeight: 600, color: '#334155', marginLeft: '2.75rem' }}>
                                                                                    Confidence Score: {isNaN(Number(getConfidenceScore(predictionResult))) ? getConfidenceScore(predictionResult) : `${(Number(getConfidenceScore(predictionResult)) * 100).toFixed(2)}%`}
                                                                                </div>
                                                                            ) : (
                                                                                <div style={{ fontSize: '0.85rem', color: '#64748b', marginLeft: '2.75rem', marginTop: '0.5rem', maxWidth: '350px', overflowWrap: 'break-word', background: '#f8fafc', padding: '0.5rem', borderRadius: '8px' }}>
                                                                                    <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>Raw Prediction Data:</div>
                                                                                    {JSON.stringify(predictionResult)}
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    ) : (
                                                                        <div style={{ color: '#64748b', fontSize: '0.9rem', fontStyle: 'italic' }}>
                                                                            Click 'Predict' to analyze
                                                                        </div>
                                                                    )}
                                                                </div>

                                                                <div>
                                                                    <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#064e3b', fontWeight: 700, letterSpacing: '0.05em', marginBottom: '0.75rem' }}>Side Effects</div>
                                                                    <div style={{ fontSize: '0.9rem', lineHeight: '1.6', color: '#334155' }}>
                                                                        {predictionResult && typeof predictionResult === 'object' && predictionResult.Side_Effects ? predictionResult.Side_Effects : (drugDetails.Side_Effects || 'None reported.')}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* Dynamic Information Card based on Tabs */}
                                                        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '20px', overflow: 'hidden', minHeight: '200px' }}>

                                                            {activeTab === 'details' && (
                                                                <>
                                                                    {predictionResult && showShapImage && getPredictionImage(predictionResult) && (
                                                                        <div style={{ padding: '1.5rem', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'center', background: '#f8fafc' }}>
                                                                            <img
                                                                                src={getPredictionImage(predictionResult)}
                                                                                alt="Prediction Visualization"
                                                                                style={{ maxWidth: '100%', maxHeight: '400px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                                                            />
                                                                        </div>
                                                                    )}
                                                                    <div style={{ padding: '1.25rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', borderBottom: '1px solid #f1f5f9' }}>
                                                                        <FileText size={20} color="#334155" />
                                                                        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#1e293b', margin: 0 }}>Basic Information</h3>
                                                                    </div>

                                                                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                                                        <thead>
                                                                            <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                                                                                <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', textTransform: 'uppercase', color: '#64748b', fontWeight: 700, letterSpacing: '0.05em', width: '40%' }}>Ingredient Name</th>
                                                                                <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', textTransform: 'uppercase', color: '#64748b', fontWeight: 700, letterSpacing: '0.05em', width: '30%' }}>Toxicity Level</th>
                                                                                <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', textTransform: 'uppercase', color: '#64748b', fontWeight: 700, letterSpacing: '0.05em', width: '30%' }}>Banned Status</th>
                                                                            </tr>
                                                                        </thead>
                                                                        <tbody>
                                                                            <tr>
                                                                                <td style={{ padding: '1.5rem', fontSize: '0.95rem', fontWeight: 600, color: '#334155', verticalAlign: 'top', lineHeight: '1.5' }}>
                                                                                    {drugDetails.Ingredient_Name || 'N/A'}
                                                                                </td>
                                                                                <td style={{ padding: '1.5rem', fontSize: '0.95rem', fontWeight: 700, color: drugDetails.Toxicity_Level === 'Low' ? '#10b981' : '#f59e0b', verticalAlign: 'top' }}>
                                                                                    {drugDetails.Toxicity_Level || 'N/A'}
                                                                                </td>
                                                                                <td style={{ padding: '1.5rem', fontSize: '0.95rem', fontWeight: 700, color: drugDetails.Banned_Status === 'No' ? '#10b981' : '#ef4444', verticalAlign: 'top' }}>
                                                                                    {drugDetails.Banned_Status || 'N/A'}
                                                                                </td>
                                                                            </tr>
                                                                        </tbody>
                                                                    </table>
                                                                </>
                                                            )}

                                                            {activeTab === 'sideEffects' && (
                                                                <>
                                                                    <div style={{ padding: '1.25rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', borderBottom: '1px solid #f1f5f9' }}>
                                                                        <CheckCircle2 size={20} color="#334155" />
                                                                        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#1e293b', margin: 0 }}>Detailed Side Effects</h3>
                                                                    </div>
                                                                    <div style={{ padding: '1.5rem', fontSize: '0.95rem', lineHeight: '1.6', color: '#334155' }}>
                                                                        {drugDetails.Side_Effects || 'None reported.'}
                                                                    </div>
                                                                </>
                                                            )}

                                                            {activeTab === 'interactions' && (
                                                                <>
                                                                    <div style={{ padding: '1.25rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', borderBottom: '1px solid #f1f5f9' }}>
                                                                        <div style={{ background: '#334155', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '4px', width: '20px', height: '20px', fontSize: '14px', fontWeight: 'bold' }}>+</div>
                                                                        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#1e293b', margin: 0 }}>Drug Interactions</h3>
                                                                    </div>
                                                                    <div style={{ padding: '1.5rem', fontSize: '0.95rem', lineHeight: '1.6', color: '#64748b', fontStyle: 'italic' }}>
                                                                        No known interaction data available for this analysis.
                                                                    </div>
                                                                </>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Side Menus */}
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '180px', height: '100%' }}>
                                                <div style={{ background: '#ffffff', border: '1px solid #f1f5f9', borderRadius: '16px', padding: '0.5rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)', flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                                                    <div
                                                        onClick={() => setActiveTab('details')}
                                                        style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem', cursor: 'pointer', borderRadius: '12px', background: activeTab === 'details' ? '#f8fafc' : 'transparent' }}
                                                    >
                                                        <FileText size={18} color="#64748b" />
                                                        <span style={{ fontSize: '0.9rem', fontWeight: 500, color: '#334155' }}>Details</span>
                                                    </div>
                                                    <div
                                                        onClick={() => setActiveTab('sideEffects')}
                                                        style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem', cursor: 'pointer', borderRadius: '12px', background: activeTab === 'sideEffects' ? '#f8fafc' : 'transparent' }}
                                                    >
                                                        <CheckCircle2 size={18} color="#10b981" />
                                                        <span style={{ fontSize: '0.9rem', fontWeight: 500, color: '#334155' }}>Side Effects</span>
                                                    </div>
                                                    <div
                                                        onClick={() => setActiveTab('interactions')}
                                                        style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem', cursor: 'pointer', borderRadius: '12px', background: activeTab === 'interactions' ? '#f8fafc' : 'transparent' }}
                                                    >
                                                        <div style={{ background: '#10b981', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '4px', width: '18px', height: '18px', fontSize: '14px', fontWeight: 'bold' }}>+</div>
                                                        <span style={{ fontSize: '0.9rem', fontWeight: 500, color: '#334155' }}>Interactions</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Quiz Section */}
                                <div style={{ background: '#eef2ff', border: '1px solid #e0e7ff', borderRadius: '24px', padding: '2rem', marginTop: '4rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                                        <div style={{ background: 'transparent', padding: '0.2rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <Lightbulb size={28} color="#4f46e5" strokeWidth={2.5} />
                                        </div>
                                        <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0, color: '#1e1b4b' }}>Test Your Knowledge</h2>
                                    </div>

                                    {!showQuiz && quizScore === null && (
                                        <div style={{ textAlign: 'center', padding: '2rem' }}>
                                            <p style={{ color: '#4338ca', marginBottom: '1.5rem', fontSize: '1.1rem' }}>Challenge yourself with our Anti-Doping awareness quiz!</p>
                                            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                                                <button
                                                    onClick={handleFetchQuiz}
                                                    disabled={isQuizLoading}
                                                    style={{
                                                        padding: '0.85rem 2.5rem', background: '#4f46e5', color: 'white',
                                                        border: 'none', borderRadius: '999px', fontWeight: 700, fontSize: '1rem',
                                                        cursor: isQuizLoading ? 'not-allowed' : 'pointer', transition: 'all 0.2s',
                                                        boxShadow: '0 4px 6px -1px rgba(79, 70, 229, 0.3)'
                                                    }}
                                                >
                                                    {isQuizLoading ? 'Loading Quiz...' : 'Start Quiz'}
                                                </button>
                                                <button
                                                    onClick={handleViewScores}
                                                    disabled={isScoresLoading}
                                                    style={{
                                                        padding: '0.85rem 2.5rem', background: 'transparent', color: '#4f46e5',
                                                        border: '2px solid #4f46e5', borderRadius: '999px', fontWeight: 700, fontSize: '1rem',
                                                        cursor: isScoresLoading ? 'not-allowed' : 'pointer', transition: 'all 0.2s'
                                                    }}
                                                >
                                                    {isScoresLoading ? 'Loading...' : 'View Scores'}
                                                </button>
                                            </div>
                                            {quizError && <p style={{ color: '#ef4444', marginTop: '1.5rem', fontWeight: 600 }}>{quizError}</p>}

                                            {showScoresList && (
                                                <div style={{ marginTop: '2.5rem', background: '#ffffff', borderRadius: '16px', border: '1px solid #e0e7ff', padding: '1.5rem', textAlign: 'left' }}>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                                        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#1e1b4b', margin: 0 }}>Past Quiz Scores</h3>
                                                        <button onClick={() => setShowScoresList(false)} style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer' }}>
                                                            <X size={20} />
                                                        </button>
                                                    </div>
                                                    {allQuizScores.length > 0 ? (
                                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                                                            {allQuizScores.map((score, idx) => (
                                                                <div key={idx} style={{ background: '#f5f3ff', color: '#4f46e5', padding: '0.5rem 1rem', borderRadius: '12px', border: '1px solid #ddd6fe', fontWeight: 800, fontSize: '1.1rem' }}>
                                                                    {score}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <p style={{ color: '#64748b', fontStyle: 'italic', margin: 0 }}>No quiz attempts found yet.</p>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {showQuiz && (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                                            {quizQuestions.map((q, qIdx) => (
                                                <div key={qIdx} style={{ background: '#ffffff', padding: '1.5rem', borderRadius: '16px', border: '1px solid #e0e7ff' }}>
                                                    <p style={{ fontWeight: 700, fontSize: '1.05rem', color: '#1e1b4b', marginBottom: '1rem' }}>
                                                        {qIdx + 1}. {q.question || 'No question text available'}
                                                    </p>
                                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                                        {q.options && typeof q.options === 'object' ? Object.entries(q.options).map(([key, value]) => (
                                                            <label
                                                                key={key}
                                                                style={{
                                                                    display: 'flex', alignItems: 'center', gap: '0.75rem',
                                                                    padding: '0.75rem 1rem', background: userAnswers[qIdx] === key ? '#eef2ff' : '#f8fafc',
                                                                    borderRadius: '12px', border: userAnswers[qIdx] === key ? '2px solid #4f46e5' : '1px solid #e2e8f0',
                                                                    cursor: 'pointer', transition: 'all 0.2s'
                                                                }}
                                                            >
                                                                <input
                                                                    type="radio"
                                                                    name={`question-${qIdx}`}
                                                                    checked={userAnswers[qIdx] === key}
                                                                    onChange={() => handleAnswerSelection(qIdx, key)}
                                                                    style={{ cursor: 'pointer' }}
                                                                />
                                                                <span style={{ fontSize: '0.95rem', color: '#312e81', fontWeight: userAnswers[qIdx] === key ? 700 : 500 }}>
                                                                    {key}: {value}
                                                                </span>
                                                            </label>
                                                        )) : <p style={{ color: '#ef4444' }}>No options available for this question.</p>}
                                                    </div>
                                                </div>
                                            ))}

                                            <div style={{ textAlign: 'center', marginTop: '1rem' }}>
                                                <button
                                                    onClick={handleSubmitQuiz}
                                                    disabled={isQuizSubmitting}
                                                    style={{
                                                        padding: '0.85rem 3rem', background: '#4f46e5', color: 'white',
                                                        border: 'none', borderRadius: '999px', fontWeight: 700, fontSize: '1rem',
                                                        cursor: isQuizSubmitting ? 'not-allowed' : 'pointer', transition: 'all 0.2s',
                                                        boxShadow: '0 4px 6px -1px rgba(79, 70, 229, 0.3)'
                                                    }}
                                                >
                                                    {isQuizSubmitting ? 'Submitting...' : 'Submit Quiz'}
                                                </button>
                                                {quizError && <p style={{ color: '#ef4444', marginTop: '1rem', fontWeight: 600 }}>{quizError}</p>}
                                            </div>
                                        </div>
                                    )}

                                    {quizScore !== null && !showQuiz && (
                                        <div style={{ textAlign: 'center', padding: '3rem', background: '#ffffff', borderRadius: '24px', border: '2px solid #4f46e5' }}>
                                            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#1e1b4b', marginBottom: '1rem' }}>Quiz Completed!</div>
                                            <div style={{ fontSize: '3.5rem', fontWeight: 900, color: '#4f46e5', marginBottom: '1.5rem' }}>
                                                Score: {quizScore}
                                            </div>
                                            <button
                                                onClick={handleFetchQuiz}
                                                style={{
                                                    padding: '0.75rem 2rem', background: 'transparent', color: '#4f46e5',
                                                    border: '2px solid #4f46e5', borderRadius: '999px', fontWeight: 700,
                                                    cursor: 'pointer', transition: 'all 0.2s'
                                                }}
                                            >
                                                Retake Quiz
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {/* Wound Analysis Section */}
                                <div style={{ background: '#fffbeb', border: '1px solid #fef3c7', borderRadius: '24px', padding: '2rem', marginTop: '4rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                                        <div style={{ background: 'transparent', padding: '0.2rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <Activity size={28} color="#d97706" strokeWidth={2.5} />
                                        </div>
                                        <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0, color: '#92400e' }}>AI Wound Analysis</h2>
                                    </div>

                                    <p style={{ fontSize: '1rem', color: '#92400e', marginBottom: '2rem', maxWidth: '80%', lineHeight: '1.5', opacity: 0.8 }}>
                                        Upload a photo of a wound to receive an instant AI-powered analysis of its type, severity, and infection risk.
                                    </p>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem' }}>
                                        {/* Left Side: Upload & Input */}
                                        <form onSubmit={handleWoundAnalysis} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                                <label style={{ fontSize: '0.9rem', fontWeight: 700, color: '#92400e' }}>Wound Title / Name</label>
                                                <input
                                                    type="text"
                                                    value={woundTitle}
                                                    onChange={(e) => setWoundTitle(e.target.value)}
                                                    placeholder="e.g., Left Knee Scratch"
                                                    style={{ padding: '0.75rem 1rem', borderRadius: '12px', border: '1px solid #fde68a', outline: 'none', background: '#ffffff', fontSize: '0.95rem' }}
                                                />
                                            </div>

                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                                <label style={{ fontSize: '0.9rem', fontWeight: 700, color: '#92400e' }}>Upload Image</label>
                                                <div
                                                    onClick={() => document.getElementById('wound-image-input').click()}
                                                    style={{
                                                        border: '2px dashed #fde68a',
                                                        borderRadius: '16px',
                                                        padding: '2rem',
                                                        textAlign: 'center',
                                                        cursor: 'pointer',
                                                        background: '#ffffff',
                                                        transition: 'all 0.2s'
                                                    }}
                                                >
                                                    <input
                                                        id="wound-image-input"
                                                        type="file"
                                                        accept="image/*"
                                                        onChange={handleWoundImageChange}
                                                        style={{ display: 'none' }}
                                                    />
                                                    {woundImagePreview ? (
                                                        <img src={woundImagePreview} alt="Preview" style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: '8px' }} />
                                                    ) : (
                                                        <div style={{ color: '#d97706', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                                                            <Search size={32} />
                                                            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Click to select or drag & drop</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            <button
                                                type="submit"
                                                disabled={isWoundAnalyzing || !woundImage}
                                                style={{
                                                    padding: '0.85rem', background: '#d97706', color: 'white',
                                                    border: 'none', borderRadius: '999px', fontWeight: 700, fontSize: '1rem',
                                                    cursor: isWoundAnalyzing || !woundImage ? 'not-allowed' : 'pointer', opacity: isWoundAnalyzing ? 0.8 : 1,
                                                    boxShadow: '0 4px 6px -1px rgba(217, 119, 6, 0.3)',
                                                    transition: 'transform 0.2s',
                                                    marginBottom: '0.5rem'
                                                }}
                                            >
                                                {isWoundAnalyzing ? 'Analyzing...' : 'Analyze Wound'}
                                            </button>

                                            <button
                                                type="button"
                                                onClick={handleViewPastWoundResults}
                                                disabled={isPastResultsLoading}
                                                style={{
                                                    padding: '0.85rem', background: 'transparent', color: '#d97706',
                                                    border: '2px solid #d97706', borderRadius: '999px', fontWeight: 700, fontSize: '1rem',
                                                    cursor: isPastResultsLoading ? 'not-allowed' : 'pointer', opacity: isPastResultsLoading ? 0.8 : 1,
                                                    transition: 'all 0.2s'
                                                }}
                                            >
                                                {isPastResultsLoading ? 'Fetching History...' : 'View Past Analysis'}
                                            </button>

                                            {woundError && (
                                                <div style={{ padding: '1rem', background: '#fef2f2', color: '#ef4444', borderRadius: '12px', border: '1px solid #fecaca', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                                                    <AlertTriangle size={18} />
                                                    {woundError}
                                                </div>
                                            )}
                                        </form>

                                        {/* Right Side: Results */}
                                        <div style={{ background: '#ffffff', borderRadius: '20px', padding: '1.5rem', border: '1px solid #fde68a', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)', minHeight: '300px' }}>
                                            {woundAnalysisResult ? (
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                                        <div>
                                                            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#92400e', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Wound Type</span>
                                                            <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#92400e', textTransform: 'capitalize' }}>{woundAnalysisResult.wound_type}</div>
                                                        </div>
                                                        <div>
                                                            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#92400e', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Severity</span>
                                                            <div style={{ fontSize: '1.1rem', fontWeight: 800, color: woundAnalysisResult.severity.toLowerCase() === 'low' ? '#10b981' : '#ef4444' }}>{woundAnalysisResult.severity}</div>
                                                        </div>
                                                    </div>

                                                    <div style={{ borderTop: '1px solid #fef3c7', paddingTop: '1rem' }}>
                                                        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#92400e', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Recommendations</span>
                                                        <p style={{ marginTop: '0.5rem', color: '#451a03', lineHeight: '1.6', fontSize: '0.95rem' }}>{woundAnalysisResult.recommended_action}</p>
                                                    </div>

                                                    <div style={{ borderTop: '1px solid #fef3c7', paddingTop: '1rem' }}>
                                                        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#92400e', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Possible Symptoms</span>
                                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
                                                            {woundAnalysisResult.possible_symptoms.map((symptom, i) => (
                                                                <span key={i} style={{ background: '#fffbeb', color: '#d97706', padding: '0.2rem 0.75rem', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 700, border: '1px solid #fde68a' }}>
                                                                    {symptom}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>

                                                    <div style={{ padding: '0.75rem', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '0.8rem', color: '#64748b', fontStyle: 'italic' }}>
                                                        {woundAnalysisResult.medical_advice}
                                                    </div>
                                                </div>
                                            ) : (
                                                <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', gap: '1rem' }}>
                                                    <Beaker size={48} opacity={0.3} />
                                                    <p style={{ fontSize: '0.9rem', fontStyle: 'italic' }}>Upload and analyze to see results here</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </>
                )
                }
            </div >

            {/* AI Chatbot Floating Widget */}
            < div style={{ position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 1000, display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                {isChatOpen && (
                    <div style={{ width: '350px', height: '450px', background: '#ffffff', borderRadius: '16px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)', display: 'flex', flexDirection: 'column', overflow: 'hidden', marginBottom: '1rem', border: '1px solid #e2e8f0' }}>
                        {/* Chat Header */}
                        <div style={{ background: '#0f172a', padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'white' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <MessageSquare size={18} />
                                <span style={{ fontWeight: 600, fontSize: '1rem' }}>Ask AI</span>
                            </div>
                            <button onClick={() => setIsChatOpen(false)} style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 0, display: 'flex' }}>
                                <X size={20} />
                            </button>
                        </div>

                        {/* Chat Messages */}
                        <div style={{ flex: 1, padding: '1rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem', background: '#f8fafc' }}>
                            {chatMessages.map((msg, idx) => (
                                <div key={idx} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                                    <div style={{
                                        background: msg.role === 'user' ? '#3b82f6' : '#ffffff',
                                        color: msg.role === 'user' ? '#ffffff' : '#334155',
                                        padding: '0.75rem 1rem',
                                        borderRadius: '12px',
                                        borderBottomRightRadius: msg.role === 'user' ? '2px' : '12px',
                                        borderBottomLeftRadius: msg.role === 'bot' ? '2px' : '12px',
                                        maxWidth: '85%',
                                        fontSize: '0.9rem',
                                        lineHeight: '1.4',
                                        boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                                        border: msg.role === 'bot' ? '1px solid #e2e8f0' : 'none'
                                    }}>
                                        {msg.text}
                                    </div>
                                </div>
                            ))}
                            {isChatLoading && (
                                <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                                    <div style={{ background: '#ffffff', color: '#94a3b8', padding: '0.75rem 1rem', borderRadius: '12px', borderBottomLeftRadius: '2px', border: '1px solid #e2e8f0', fontSize: '0.9rem' }}>
                                        Typing...
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Chat Input */}
                        <form onSubmit={handleSendMessage} style={{ padding: '0.75rem', background: '#ffffff', borderTop: '1px solid #e2e8f0', display: 'flex', gap: '0.5rem' }}>
                            <input
                                type="text"
                                value={chatInput}
                                onChange={(e) => setChatInput(e.target.value)}
                                placeholder="Type your symptoms..."
                                style={{ flex: 1, padding: '0.75rem 1rem', border: '1px solid #cbd5e1', borderRadius: '999px', fontSize: '0.9rem', outline: 'none' }}
                                disabled={isChatLoading}
                            />
                            <button
                                type="submit"
                                disabled={isChatLoading || !chatInput.trim()}
                                style={{ background: '#3b82f6', color: 'white', border: 'none', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: isChatLoading || !chatInput.trim() ? 'not-allowed' : 'pointer', opacity: isChatLoading || !chatInput.trim() ? 0.7 : 1 }}
                            >
                                <Send size={18} />
                            </button>
                        </form>
                    </div>
                )}

                {/* Chatbot Toggle Button */}
                <button
                    onClick={() => setIsChatOpen(!isChatOpen)}
                    style={{ background: '#0f172a', color: 'white', border: 'none', borderRadius: '999px', padding: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.75rem', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)', transition: 'transform 0.2s', transform: isChatOpen ? 'scale(0.95)' : 'scale(1)' }}
                >
                    {isChatOpen ? <X size={24} /> : <MessageSquare size={24} />}
                    {!isChatOpen && <span style={{ fontWeight: 600, fontSize: '1.05rem', paddingRight: '0.5rem' }}>Ask AI</span>}
                </button>
            </div >

            {/* Past Wound Analysis Results Modal */}
            {
                showPastResultsModal && (
                    <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.5)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
                        <div style={{ background: 'white', borderRadius: '24px', width: '100%', maxWidth: '900px', maxHeight: '85vh', overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}>
                            <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fffbeb' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <Activity size={24} color="#d97706" />
                                    <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#92400e', margin: 0 }}>Past Wound Analyses</h2>
                                </div>
                                <button onClick={() => setShowPastResultsModal(false)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#94a3b8' }}>
                                    <X size={24} />
                                </button>
                            </div>

                            <div style={{ flex: 1, padding: '2rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                {pastWoundResults.length > 0 ? (
                                    pastWoundResults.map((result, index) => (
                                        <div key={result._id || index} style={{ border: '1px solid #fde68a', borderRadius: '16px', padding: '1.5rem', background: '#fffcf0' }}>
                                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', marginBottom: '1.25rem' }}>
                                                <div>
                                                    <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#92400e', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Analysis #{index + 1}</div>
                                                    <div style={{ fontSize: '1rem', fontWeight: 800, color: '#451a03' }}>{result.wound_type || 'Unknown'}</div>
                                                </div>
                                                <div>
                                                    <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#92400e', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Severity</div>
                                                    <div style={{ fontSize: '1rem', fontWeight: 800, color: (result.severity || '').toLowerCase() === 'low' ? '#10b981' : '#ef4444' }}>{result.severity || 'N/A'}</div>
                                                </div>
                                                <div>
                                                    <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#92400e', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Infection Risk</div>
                                                    <div style={{ fontSize: '1rem', fontWeight: 800, color: (result.infection_risk || '').toLowerCase() === 'low' ? '#10b981' : '#f59e0b' }}>{result.infection_risk || 'N/A'}</div>
                                                </div>
                                            </div>

                                            <div style={{ borderTop: '1px dotted #fde68a', paddingTop: '1rem', marginBottom: '1rem' }}>
                                                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#92400e', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Recommendations</div>
                                                <p style={{ fontSize: '0.9rem', color: '#451a03', lineHeight: '1.5' }}>{result.recommended_action}</p>
                                            </div>

                                            {result.possible_symptoms && result.possible_symptoms.length > 0 && (
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                                    {result.possible_symptoms.map((s, i) => (
                                                        <span key={i} style={{ background: '#ffffff', color: '#d97706', padding: '0.15rem 0.6rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600, border: '1px solid #fde68a' }}>
                                                            {s}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    ))
                                ) : (
                                    <div style={{ height: '300px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', gap: '1rem' }}>
                                        <FileText size={48} opacity={0.3} />
                                        <p>No past analysis results found.</p>
                                    </div>
                                )}
                            </div>

                            <div style={{ padding: '1.5rem 2rem', borderTop: '1px solid #e2e8f0', background: '#f8fafc', textAlign: 'right' }}>
                                <button onClick={() => setShowPastResultsModal(false)} style={{ padding: '0.6rem 2rem', background: '#1e293b', color: 'white', border: 'none', borderRadius: '999px', fontWeight: 600, cursor: 'pointer' }}>
                                    Close History
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }

            {/* Admin User Details Modal */}
            {
                role === 'admin' && showUserDetailModal && selectedAdminUser && (
                    <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(8px)', zIndex: 5000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
                        <div style={{ backgroundColor: 'white', padding: '2.5rem', borderRadius: '32px', width: '90%', maxWidth: '1000px', maxHeight: '90vh', overflowY: 'auto', position: 'relative', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}>
                            <button onClick={() => { setShowUserDetailModal(false); setFeedbackError(''); setFeedbackSuccess(''); setFeedbackText(''); }} style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', border: 'none', background: '#f1f5f9', borderRadius: '999px', padding: '0.5rem', cursor: 'pointer', transition: 'all 0.2s' }}>
                                <X size={24} color="#64748b" />
                            </button>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2.5rem' }}>
                                <div style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)', width: '64px', height: '64px', borderRadius: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                                    <User size={32} strokeWidth={2.5} />
                                </div>
                                <div>
                                    <h2 style={{ fontSize: '1.8rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>{selectedAdminUser.name}</h2>
                                    <p style={{ margin: '0.25rem 0 0 0', fontSize: '1.1rem', color: '#64748b' }}>{selectedAdminUser.email}</p>
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>

                                {/* Sidebar Info */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                                    <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '24px', border: '1px solid #e2e8f0' }}>
                                        <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#475569', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <ClipboardList size={18} /> Quiz Performance
                                        </h3>
                                        {selectedAdminUser.all_quiz_scores && selectedAdminUser.all_quiz_scores.length > 0 ? (
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                                {selectedAdminUser.all_quiz_scores.map((score, sIdx) => (
                                                    <div key={sIdx} style={{ background: '#ffffff', border: '1px solid #ddd6fe', color: '#4f46e5', padding: '0.5rem 1rem', borderRadius: '12px', fontWeight: 800 }}>
                                                        Score: {score}/5
                                                    </div>
                                                ))}
                                            </div>
                                        ) : <p style={{ color: '#94a3b8', fontStyle: 'italic' }}>No quiz attempts yet.</p>}
                                    </div>

                                    <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '24px', border: '1px solid #e2e8f0' }}>
                                        <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#475569', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <Beaker size={18} /> Viewed Drugs
                                        </h3>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                            {selectedAdminUser.viewed_drugs && selectedAdminUser.viewed_drugs.length > 0 ? (
                                                selectedAdminUser.viewed_drugs.map((drug, dIdx) => (
                                                    <div key={dIdx} style={{ background: '#ffffff', padding: '0.75rem 1rem', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                        <span style={{ fontWeight: 600, color: '#1e293b' }}>{drug.drug_name}</span>
                                                        <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{drug.info?.Toxicity_Level || 'N/A'}</span>
                                                    </div>
                                                ))
                                            ) : <p style={{ color: '#94a3b8', fontStyle: 'italic' }}>No drugs viewed yet.</p>}
                                        </div>
                                    </div>
                                </div>

                                {/* Main Content Area in Modal */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                                    <div>
                                        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                            <Activity size={22} color="#4f46e5" /> Analysis Records
                                        </h3>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                            {selectedAdminUser.predictions && selectedAdminUser.predictions.length > 0 ? (
                                                selectedAdminUser.predictions.map((pred, pIdx) => (
                                                    <div key={pIdx} style={{ background: '#ffffff', padding: '1.25rem', borderRadius: '20px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                                                            <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#1e293b' }}>{pred.drug_name}</h4>
                                                            <span style={{ background: pred.prediction === 'Safe' ? '#f0fdf4' : '#fef2f2', color: pred.prediction === 'Safe' ? '#16a34a' : '#dc2626', padding: '0.25rem 0.75rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 800 }}>
                                                                {pred.prediction}
                                                            </span>
                                                        </div>
                                                        <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                                                            Confidence: {(pred.confidence_score * 100).toFixed(1)}%
                                                        </div>
                                                    </div>
                                                ))
                                            ) : <p style={{ color: '#94a3b8', fontStyle: 'italic' }}>No prediction records found.</p>}

                                            {selectedAdminUser.view_analysis && selectedAdminUser.view_analysis.length > 0 && (
                                                <>
                                                    <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#64748b', marginTop: '1rem', marginBottom: '0.5rem' }}>Wound Analysis History</h4>
                                                    {selectedAdminUser.view_analysis.map((wipe, wIdx) => (
                                                        <div key={wIdx} style={{ background: '#fffbeb', padding: '1rem', borderRadius: '16px', border: '1px solid #fef3c7' }}>
                                                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                                <span style={{ fontWeight: 700, color: '#92400e' }}>{wipe.wound_type}</span>
                                                                <span style={{ fontSize: '0.8rem', color: '#d97706' }}>{wipe.severity}</span>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </>
                                            )}
                                        </div>
                                    </div>

                                    {/* Feedback Section */}
                                    <div style={{ marginTop: '2.5rem', paddingTop: '2rem', borderTop: '1px solid #e2e8f0' }}>
                                        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                            <MessageSquare size={22} color="#4f46e5" /> Send Feedback to User
                                        </h3>

                                        <form onSubmit={handleSendFeedback} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                            <textarea
                                                value={feedbackText}
                                                onChange={(e) => setFeedbackText(e.target.value)}
                                                placeholder="Type your feedback here..."
                                                required
                                                style={{
                                                    width: '100%', minHeight: '120px', padding: '1rem',
                                                    borderRadius: '16px', border: '1px solid #e2e8f0',
                                                    fontSize: '0.95rem', resize: 'vertical',
                                                    fontFamily: 'inherit', outline: 'none',
                                                    transition: 'border-color 0.2s'
                                                }}
                                                onFocus={(e) => e.target.style.borderColor = '#4f46e5'}
                                                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                                            />

                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <div style={{ fontSize: '0.9rem' }}>
                                                    {feedbackError && <span style={{ color: '#ef4444' }}>{feedbackError}</span>}
                                                    {feedbackSuccess && <span style={{ color: '#10b981', fontWeight: 600 }}>{feedbackSuccess}</span>}
                                                </div>
                                                <button
                                                    type="submit"
                                                    disabled={isFeedbackSubmitting || !feedbackText.trim()}
                                                    style={{
                                                        padding: '0.75rem 2rem', background: '#4f46e5', color: 'white',
                                                        border: 'none', borderRadius: '999px', fontWeight: 700,
                                                        cursor: isFeedbackSubmitting || !feedbackText.trim() ? 'not-allowed' : 'pointer',
                                                        opacity: isFeedbackSubmitting ? 0.8 : 1,
                                                        transition: 'all 0.2s', boxShadow: '0 4px 6px -1px rgba(79, 70, 229, 0.3)'
                                                    }}
                                                >
                                                    {isFeedbackSubmitting ? 'Sending...' : 'Send Feedback'}
                                                </button>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )
            }

            {/* User Feedback Modal */}
            {
                role === 'user' && showFeedbackModal && (
                    <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(8px)', zIndex: 5000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
                        <div style={{ backgroundColor: 'white', padding: '2.5rem', borderRadius: '32px', width: '90%', maxWidth: '800px', maxHeight: '85vh', overflowY: 'auto', position: 'relative', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}>
                            <button onClick={() => setShowFeedbackModal(false)} style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', border: 'none', background: '#f1f5f9', borderRadius: '999px', padding: '0.5rem', cursor: 'pointer', transition: 'all 0.2s' }}>
                                <X size={24} color="#64748b" />
                            </button>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2.5rem' }}>
                                <div style={{ background: '#eef2ff', padding: '0.75rem', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <MessageSquare size={32} color="#4f46e5" strokeWidth={2.5} />
                                </div>
                                <h2 style={{ fontSize: '1.8rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>Expert Feedback</h2>
                            </div>

                            {isUserFeedbackLoading ? (
                                <div style={{ textAlign: 'center', padding: '3rem' }}>
                                    <Activity size={40} className="animate-spin" color="#4f46e5" />
                                    <p style={{ marginTop: '1rem', color: '#64748b', fontSize: '1.1rem' }}>Fetching your latest feedback...</p>
                                </div>
                            ) : userFeedbackError ? (
                                <div style={{ color: '#ef4444', fontSize: '1rem', background: '#fef2f2', padding: '1.5rem', borderRadius: '20px', border: '1px solid #fee2e2' }}>
                                    <AlertTriangle size={20} style={{ verticalAlign: 'middle', marginRight: '0.75rem' }} />
                                    {userFeedbackError}. Please try again later.
                                </div>
                            ) : userFeedbackItems.length > 0 ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                                    {userFeedbackItems.map((fb, idx) => (
                                        <div key={idx} style={{
                                            background: '#f8fafc',
                                            padding: '1.5rem',
                                            borderRadius: '24px',
                                            border: '1px solid #e2e8f0',
                                            boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
                                        }}>
                                            <p style={{ margin: 0, fontSize: '1.1rem', color: '#334155', lineHeight: '1.7', fontWeight: 500 }}>{fb.feedback}</p>
                                            <div style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                <div style={{ width: '24px', height: '2px', background: '#cbd5e1' }} />
                                                <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                                    Admin: {fb.admin_email}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div style={{ textAlign: 'center', padding: '4rem 2rem', background: '#f8fafc', borderRadius: '24px', border: '1px dashed #e2e8f0' }}>
                                    <MessageSquare size={48} color="#cbd5e1" style={{ marginBottom: '1rem' }} />
                                    <p style={{ margin: 0, fontSize: '1.1rem', color: '#94a3b8', fontStyle: 'italic' }}>No expert feedback available yet. Your analysis results are being monitored.</p>
                                </div>
                            )}

                            <div style={{ marginTop: '2.5rem', textAlign: 'center' }}>
                                <button onClick={() => setShowFeedbackModal(false)} style={{ padding: '0.75rem 2.5rem', background: '#1e293b', color: 'white', border: 'none', borderRadius: '999px', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s' }}>
                                    Close Feedback
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }
        </div>
    );
};

export default Dashboard;
