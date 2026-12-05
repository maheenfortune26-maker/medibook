import React, { useState, useRef, useEffect } from 'react'
import { useAppContext } from '../context/AppContext'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import axios from 'axios'

const QUICK_PROMPTS = [
  'I have a persistent headache',
  'I feel chest tightness',
  'I have a skin rash',
  'Help me find the right doctor',
  'I have stomach pain',
  'My child has a fever',
]

// Rule-based AI responses — no API key needed
const getRuleBasedReply = (message) => {
  const msg = message.toLowerCase()

  // Greetings
  if (msg.match(/^(hi|hello|hey|salaam|salam|assalam)/)) {
    return "Hello! 👋 I'm MediBook AI, your health assistant. Tell me about your symptoms and I'll help you find the right doctor. What's bothering you today?"
  }

  // Headache / migraine
  if (msg.includes('headache') || msg.includes('migraine') || msg.includes('head pain') || msg.includes('head hurts')) {
    return "Headaches can have many causes — tension, dehydration, migraines, or high blood pressure. 🧠\n\n**What to do now:**\n• Drink 2 glasses of water\n• Rest in a quiet, dark room\n• Avoid screen time for 30 minutes\n\n**See a doctor if:** headache is severe, lasts more than 3 days, or comes with fever/vomiting.\n\n👨‍⚕️ I recommend booking a **Neurologist** or **General Physician**. Book an appointment below."
  }

  // Fever
  if (msg.includes('fever') || msg.includes('temperature') || msg.includes('hot') && msg.includes('body')) {
    return "Fever is your body fighting an infection. 🌡️\n\n**What to do now:**\n• Take paracetamol (follow dosage on pack)\n• Stay hydrated — drink water/ORS\n• Rest and avoid cold exposure\n\n**See a doctor if:** fever is above 39°C (102°F), lasts more than 3 days, or child under 2 has fever.\n\n👨‍⚕️ Recommended: **General Physician** or **Pediatrician** (for children)."
  }

  // Chest pain
  if (msg.includes('chest') || msg.includes('heart') || msg.includes('chest pain') || msg.includes('chest tight')) {
    return "⚠️ Chest pain should always be taken seriously.\n\n**If you have:** severe chest pain, pain spreading to arm/jaw, shortness of breath — **call emergency services immediately (115/1122)**.\n\n**For mild chest tightness:**\n• Sit down and rest\n• Avoid physical exertion\n• Take slow deep breaths\n\n👨‍⚕️ Please book a **Cardiologist** appointment as soon as possible. Don't ignore chest symptoms."
  }

  // Stomach / digestion
  if (msg.includes('stomach') || msg.includes('abdomen') || msg.includes('digestion') || msg.includes('nausea') || msg.includes('vomit') || msg.includes('diarrhea') || msg.includes('constipat')) {
    return "Digestive issues are very common. 🤢\n\n**What to do now:**\n• Avoid spicy, oily, or heavy foods\n• Drink ORS or plain water\n• Eat light meals (khichdi, rice, toast)\n• Rest\n\n**See a doctor if:** symptoms last more than 2 days, there's blood in stool, or pain is severe.\n\n👨‍⚕️ Recommended: **Gastroenterologist** or **General Physician**."
  }

  // Skin
  if (msg.includes('skin') || msg.includes('rash') || msg.includes('itch') || msg.includes('acne') || msg.includes('pimple') || msg.includes('allerg')) {
    return "Skin issues can be caused by allergies, infections, or hormonal changes. 🩹\n\n**What to do now:**\n• Avoid scratching the area\n• Keep the area clean and dry\n• Avoid any new soaps/creams that may have caused it\n• Antihistamine cream can help with itching\n\n**See a doctor if:** rash spreads rapidly, has pus, or comes with fever.\n\n👨‍⚕️ Recommended: **Dermatologist**."
  }

  // Cold / cough / flu
  if (msg.includes('cold') || msg.includes('cough') || msg.includes('flu') || msg.includes('sneez') || msg.includes('runny nose') || msg.includes('sore throat')) {
    return "Sounds like a cold or upper respiratory infection. 🤧\n\n**What to do now:**\n• Rest and stay warm\n• Drink warm water with honey and lemon\n• Steam inhalation helps with congestion\n• OTC cold medicine can relieve symptoms\n\n**See a doctor if:** fever above 38.5°C, difficulty breathing, or symptoms worsen after 5 days.\n\n👨‍⚕️ Recommended: **General Physician** or **ENT Specialist**."
  }

  // Back pain / joint pain
  if (msg.includes('back pain') || msg.includes('joint') || msg.includes('knee') || msg.includes('bone') || msg.includes('spine') || msg.includes('muscle pain')) {
    return "Back and joint pain is very common, often from posture or strain. 🦴\n\n**What to do now:**\n• Apply a warm compress to the area\n• Gentle stretching can help\n• Avoid heavy lifting\n• OTC pain relievers (ibuprofen) can help\n\n**See a doctor if:** pain is severe, comes with numbness, or doesn't improve in a week.\n\n👨‍⚕️ Recommended: **Orthopedic Surgeon** or **General Physician**."
  }

  // Mental health / anxiety / stress
  if (msg.includes('anxiet') || msg.includes('stress') || msg.includes('depress') || msg.includes('mental') || msg.includes('sad') || msg.includes('panic') || msg.includes('worried')) {
    return "Thank you for sharing that with me. Mental health is just as important as physical health. 💙\n\n**What can help right now:**\n• Take slow deep breaths (inhale 4 sec, hold 4, exhale 4)\n• Talk to someone you trust\n• Avoid caffeine and social media for a while\n• Go for a short walk outside\n\n**You deserve proper support.** Please don't hesitate to seek help.\n\n👨‍⚕️ Recommended: **Psychiatrist** or **Psychologist**. Booking an appointment is a brave and healthy choice."
  }

  // Diabetes / blood sugar
  if (msg.includes('diabetes') || msg.includes('sugar') || msg.includes('blood sugar') || msg.includes('insulin')) {
    return "Diabetes management is very important. 🩺\n\n**General tips:**\n• Monitor blood sugar regularly\n• Avoid sugary drinks and white rice/bread\n• Exercise for 30 minutes daily\n• Take medications as prescribed\n\n**See a doctor if:** blood sugar is very high/low, you feel dizzy/confused, or have unusual thirst.\n\n👨‍⚕️ Recommended: **General Physician** or **Endocrinologist** for ongoing management."
  }

  // Eye problems
  if (msg.includes('eye') || msg.includes('vision') || msg.includes('blur') || msg.includes('sight')) {
    return "Eye problems need careful attention. 👁️\n\n**What to do now:**\n• Avoid rubbing your eyes\n• Rest your eyes from screens\n• If something is in your eye, rinse with clean water\n\n**See a doctor immediately if:** sudden vision loss, severe eye pain, or redness with discharge.\n\n👨‍⚕️ Recommended: **Ophthalmologist**."
  }

  // Child / baby
  if (msg.includes('child') || msg.includes('baby') || msg.includes('infant') || msg.includes('kid') || msg.includes('toddler')) {
    return "Children need extra care when unwell. 👶\n\n**General guidance:**\n• Keep the child hydrated\n• Monitor temperature regularly\n• Keep them comfortable and calm\n• Don't give adult medications to children\n\n**See a doctor if:** child is under 3 months with any fever, refuses to eat, or is unusually sleepy.\n\n👨‍⚕️ Recommended: **Pediatrician** — specialist in children's health."
  }

  // Women's health
  if (msg.includes('period') || msg.includes('menstrual') || msg.includes('pregnancy') || msg.includes('pregnant') || msg.includes('gynec') || msg.includes('women')) {
    return "Women's health concerns are important and deserve proper attention. 👩‍⚕️\n\n**General advice:**\n• Track your symptoms and cycle\n• Stay hydrated and maintain a balanced diet\n• Don't ignore unusual or persistent symptoms\n\n**See a doctor if:** symptoms are severe, unusual, or you have concerns about pregnancy.\n\n👨‍⚕️ Recommended: **Gynecologist** — specialist in women's health."
  }

  // Find doctor
  if (msg.includes('find doctor') || msg.includes('which doctor') || msg.includes('what doctor') || msg.includes('recommend doctor') || msg.includes('right doctor')) {
    return "I can help you find the right doctor! 🩺\n\nHere's a quick guide:\n• **General symptoms** → General Physician\n• **Skin issues** → Dermatologist\n• **Heart/chest** → Cardiologist\n• **Children** → Pediatrician\n• **Women's health** → Gynecologist\n• **Mental health** → Psychiatrist\n• **Stomach/digestion** → Gastroenterologist\n• **Bones/joints** → Orthopedic Surgeon\n• **Brain/nerves** → Neurologist\n• **Eyes** → Ophthalmologist\n• **Ear/nose/throat** → ENT Specialist\n\nTell me your symptoms and I'll suggest the best match! Or use the **Doctors** page to browse all available specialists."
  }

  // Thank you
  if (msg.includes('thank') || msg.includes('thanks') || msg.includes('shukriya') || msg.includes('jazak')) {
    return "You're welcome! 😊 Take care of yourself. If you need more help or want to book an appointment with a doctor, I'm here anytime. Stay healthy! 💙"
  }

  // Emergency
  if (msg.includes('emergency') || msg.includes('urgent') || msg.includes('dying') || msg.includes('unconscious') || msg.includes('bleeding')) {
    return "⚠️ **THIS SOUNDS URGENT**\n\nIf this is a medical emergency:\n• **Pakistan Emergency:** Call **115** (Rescue) or **1122**\n• **Go to the nearest Emergency Room immediately**\n• Do not wait — get help now\n\nIf it's not an emergency right now, please describe your symptoms and I'll guide you to the right specialist."
  }

  // Default / unknown
  return `I understand you're concerned about your health. 💙\n\nCould you tell me more specifically:\n• **Where** does it hurt or feel unusual?\n• **How long** have you had this symptom?\n• **Any other** symptoms along with it?\n\nWith more details, I can guide you to the right specialist and give better advice. You can also browse our **Doctors** page to find a specialist directly.`
}

const AIChat = () => {
  const { token, backendUrl } = useAppContext()
  const navigate = useNavigate()
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hello! 👋 I'm MediBook AI, your health assistant.\n\nI can help you:\n• Understand your symptoms\n• Find the right specialist\n• Get basic health guidance\n\nWhat health concern can I help you with today?"
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [matchedDoctors, setMatchedDoctors] = useState([])
  const messagesEndRef = useRef(null)
  const recognitionRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      toast.error('Voice input not supported. Please use Chrome browser.')
      return
    }
    const recognition = new SpeechRecognition()
    recognition.continuous = false
    recognition.interimResults = true
    recognition.lang = 'en-US'
    recognition.onstart = () => setIsListening(true)
    recognition.onend = () => setIsListening(false)
    recognition.onresult = (event) => {
      let transcript = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript
      }
      setInput(transcript)
    }
    recognition.onerror = (e) => {
      setIsListening(false)
      if (e.error !== 'no-speech') toast.error('Voice error: ' + e.error)
    }
    recognitionRef.current = recognition
    recognition.start()
  }

  const stopListening = () => {
    recognitionRef.current?.stop()
    setIsListening(false)
  }

  const sendMessage = async (text) => {
    const msg = text || input.trim()
    if (!msg) return

    const userMsg = { role: 'user', content: msg }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    // Simulate typing delay
    await new Promise(r => setTimeout(r, 600 + Math.random() * 400))

    // Get rule-based reply
    const reply = getRuleBasedReply(msg)
    setMessages(prev => [...prev, { role: 'assistant', content: reply }])

    // Try to match doctors from backend
    if (token) {
      try {
        const { data } = await axios.post(`${backendUrl}/api/user/match-doctors`,
          { symptoms: msg },
          { headers: { token } }
        )
        if (data.success && data.doctors?.length > 0) {
          setMatchedDoctors(data.doctors.slice(0, 3))
        }
      } catch { /* silent */ }
    }

    setLoading(false)
  }

  const formatMessage = (text) => {
    // Simple markdown-like formatting
    return text.split('\n').map((line, i) => {
      if (line.startsWith('**') && line.endsWith('**')) {
        return <p key={i} className="font-bold text-text-main">{line.replace(/\*\*/g, '')}</p>
      }
      if (line.includes('**')) {
        const parts = line.split('**')
        return (
          <p key={i}>
            {parts.map((part, j) => j % 2 === 1 ? <strong key={j}>{part}</strong> : part)}
          </p>
        )
      }
      if (line.startsWith('•')) {
        return <p key={i} className="pl-3">{line}</p>
      }
      if (line.startsWith('⚠️') || line.startsWith('⚠')) {
        return <p key={i} className="font-bold text-red-600">{line}</p>
      }
      return <p key={i}>{line}</p>
    })
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 h-[calc(100vh-80px)] flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-primary to-blue-600 rounded-xl flex items-center justify-center text-xl">
            🤖
          </div>
          <div>
            <h1 className="font-bold text-text-main">MediBook AI Assistant</h1>
            <p className="text-xs text-green-500 flex items-center gap-1">
              <span className="w-2 h-2 bg-green-400 rounded-full inline-block animate-pulse" />
              Online · Smart Health Guidance
            </p>
          </div>
        </div>
        <button onClick={() => { setMessages([{ role: 'assistant', content: "Hello! 👋 I'm MediBook AI. What health concern can I help you with today?" }]); setMatchedDoctors([]) }}
          className="text-xs text-text-muted hover:text-text-main border border-gray-200 rounded-lg px-3 py-1.5">
          Clear chat
        </button>
      </div>

      <div className="flex gap-4 flex-1 min-h-0">
        {/* Chat */}
        <div className="flex-1 flex flex-col min-h-0">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-1">
            {messages.map((msg, i) => (
              <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-sm
                  ${msg.role === 'user' ? 'bg-primary text-white' : 'bg-blue-50'}`}>
                  {msg.role === 'user' ? '👤' : '🤖'}
                </div>
                <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed space-y-1
                  ${msg.role === 'user'
                    ? 'bg-primary text-white rounded-tr-sm'
                    : 'bg-white border border-gray-100 text-text-main rounded-tl-sm shadow-sm'}`}>
                  {msg.role === 'assistant' ? formatMessage(msg.content) : msg.content}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-xl bg-blue-50 flex items-center justify-center text-sm">🤖</div>
                <div className="bg-white border border-gray-100 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
                  <div className="flex gap-1 items-center">
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick prompts */}
          {messages.length <= 1 && (
            <div className="mb-3">
              <p className="text-xs text-text-muted mb-2">Common concerns:</p>
              <div className="flex flex-wrap gap-2">
                {QUICK_PROMPTS.map((p, i) => (
                  <button key={i} onClick={() => sendMessage(p)}
                    className="text-xs px-3 py-1.5 bg-blue-50 text-primary rounded-full hover:bg-blue-100 transition-colors border border-blue-100">
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input bar */}
          <div className="bg-white border border-gray-200 rounded-2xl flex items-end gap-2 p-3 shadow-sm">
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() } }}
              placeholder="Describe your symptoms or ask a health question..."
              rows={1}
              className="flex-1 resize-none outline-none text-sm text-text-main placeholder-gray-400 max-h-28 overflow-y-auto"
            />
            {/* Mic */}
            <button
              onClick={isListening ? stopListening : startListening}
              title={isListening ? 'Stop recording' : 'Speak your symptoms'}
              className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all flex-shrink-0
                ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>
              {isListening ? (
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <rect x="6" y="6" width="12" height="12" rx="2" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
              )}
            </button>
            {/* Send */}
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim() || loading}
              className="w-9 h-9 bg-primary text-white rounded-xl flex items-center justify-center hover:bg-primary-dark transition-colors disabled:opacity-40 flex-shrink-0">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
          <p className="text-xs text-center text-text-muted mt-2">
            🔒 General health guidance only · Always consult a real doctor for medical decisions
          </p>
        </div>

        {/* Doctor sidebar */}
        {matchedDoctors.length > 0 && (
          <div className="w-60 flex-shrink-0">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sticky top-4">
              <h3 className="font-semibold text-sm text-text-main mb-3 flex items-center gap-2">
                🩺 Suggested Doctors
              </h3>
              <div className="space-y-3">
                {matchedDoctors.map(doc => (
                  <div key={doc._id}
                    onClick={() => navigate(`/appointment/${doc._id}`)}
                    className="flex items-start gap-2 p-2 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors border border-transparent hover:border-primary/20">
                    <img
                      src={doc.image || `https://ui-avatars.com/api/?name=${doc.name}&background=1A6DC4&color=fff`}
                      alt={doc.name}
                      className="w-10 h-10 rounded-xl object-cover flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-text-main truncate">{doc.name}</p>
                      <p className="text-xs text-primary truncate">{doc.speciality}</p>
                      <p className="text-xs text-text-muted">${doc.fees} · ⭐ {doc.rating || '4.5'}</p>
                    </div>
                  </div>
                ))}
              </div>
              <button onClick={() => navigate('/doctors')}
                className="w-full text-xs text-primary font-medium mt-3 py-2 border border-primary/20 rounded-xl hover:bg-primary/5 transition-colors">
                View all doctors →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default AIChat