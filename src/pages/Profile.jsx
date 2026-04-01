import { useState, useRef, useEffect } from 'react'
import './Profile.css'

const DEFAULT_PROMPT =
  'make me look like a jaw-dropping professional model, chiseled jawline, ' +
  'glowing flawless skin, perfect white teeth, smoldering gaze, magazine cover, ' +
  'HDR photography, studio lighting, irresistible, scientifically attractive'

const EMPTY_PROFILE = {
  name: '',
  age: '',
  bio: '',
  originalPhoto: null,       // base64 of uploaded main photo
  profilePhoto: null,        // AI-generated URL of main photo
  extraOriginalPhoto: null,  // base64 of uploaded extra photo
  extraPhoto: null,          // AI-generated URL of extra photo
}

function compressImage(objectUrl, maxWidth = 800) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, maxWidth / img.width)
      const canvas = document.createElement('canvas')
      canvas.width = img.width * scale
      canvas.height = img.height * scale
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
      resolve(canvas.toDataURL('image/jpeg', 0.8))
    }
    img.src = objectUrl
  })
}

async function runGeneration(imageSource, promptText) {
  const res = await fetch('/api/enhance', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      imageBase64: imageSource,
      prompt: promptText.trim() || DEFAULT_PROMPT,
    }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.error || 'Generation failed.')
  }
  const data = await res.json()
  return data.url
}

// ── Photo block ────────────────────────────────────────────────────────────
// Reusable upload + AI enhance block

function PhotoBlock({ label, imageSource, aiPhoto, prompt, onPromptChange, onUpload, onGenerate, loading, inputRef, small }) {
  const displayPhoto = aiPhoto ?? imageSource
  return (
    <div className="photo-block">
      {label && <span className="photo-block-label">{label}</span>}
      <div
        className={`photo-upload-box${small ? ' photo-upload-box--small' : ''}`}
        onClick={() => inputRef.current.click()}
      >
        {displayPhoto
          ? <img src={displayPhoto} alt={label} className="photo-preview" />
          : <span className="photo-placeholder">+ Add Photo</span>
        }
        {loading && (
          <div className="photo-loading-overlay">
            <div className="spinner" />
          </div>
        )}
      </div>
      <input ref={inputRef} type="file" accept="image/*" onChange={onUpload} style={{ display: 'none' }} />

      {imageSource && (
        <>
          <div className="prompt-section">
            <label className="prompt-label">
              AI prompt
              <span className="prompt-hint">leave blank for default prompt</span>
            </label>
            <textarea
              className="prompt-input"
              rows={2}
              placeholder={DEFAULT_PROMPT}
              value={prompt}
              onChange={e => onPromptChange(e.target.value)}
            />
          </div>
          <button className="generate-btn" onClick={onGenerate} disabled={loading}>
            {loading ? 'Consulting the AI...' : aiPhoto ? 'Re-optimize' : 'AI Optimize'}
          </button>
        </>
      )}
    </div>
  )
}

// ── Edit view ──────────────────────────────────────────────────────────────

function EditProfile({ profile, onSave }) {
  const [form, setForm] = useState(profile)
  const [prompt, setPrompt] = useState('')
  const [extraPrompt, setExtraPrompt] = useState('')
  const [loadingMain, setLoadingMain] = useState(false)
  const [loadingExtra, setLoadingExtra] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const profileInputRef = useRef(null)
  const extraInputRef = useRef(null)

  function setField(key, value) {
    setForm(f => ({ ...f, [key]: value }))
  }

  async function handleProfileUpload(e) {
    const file = e.target.files[0]
    if (!file) return
    const base64 = await compressImage(URL.createObjectURL(file))
    setForm(f => ({ ...f, originalPhoto: base64, profilePhoto: null }))
    setError(null)
  }

  async function handleExtraUpload(e) {
    const file = e.target.files[0]
    if (!file) return
    const base64 = await compressImage(URL.createObjectURL(file))
    setForm(f => ({ ...f, extraOriginalPhoto: base64, extraPhoto: null }))
  }

  async function handleGenerateMain() {
    if (!form.originalPhoto) return
    setLoadingMain(true)
    setError(null)
    try {
      const url = await runGeneration(form.originalPhoto, prompt)
      setForm(f => ({ ...f, profilePhoto: url }))
    } catch (err) {
      setError(err?.message || 'Generation failed.')
      console.error(err)
    } finally {
      setLoadingMain(false)
    }
  }

  async function handleGenerateExtra() {
    if (!form.extraOriginalPhoto) return
    setLoadingExtra(true)
    setError(null)
    try {
      const url = await runGeneration(form.extraOriginalPhoto, extraPrompt)
      setForm(f => ({ ...f, extraPhoto: url }))
    } catch (err) {
      setError(err?.message || 'Generation failed.')
      console.error(err)
    } finally {
      setLoadingExtra(false)
    }
  }

  async function handleSave() {
    setSaving(true)
    setError(null)
    let finalForm = { ...form }

    try {
      // Auto-enhance main photo if not already done
      if (finalForm.originalPhoto && !finalForm.profilePhoto) {
        finalForm.profilePhoto = await runGeneration(finalForm.originalPhoto, prompt)
      }
      // Auto-enhance extra photo if not already done
      if (finalForm.extraOriginalPhoto && !finalForm.extraPhoto) {
        finalForm.extraPhoto = await runGeneration(finalForm.extraOriginalPhoto, extraPrompt)
      }
    } catch (err) {
      setError(err?.message || 'Auto-enhancement failed. Try again.')
      console.error(err)
      setSaving(false)
      return
    }

    setSaving(false)
    onSave(finalForm)
  }

  const isBusy = loadingMain || loadingExtra || saving

  return (
    <div className="profile-page">
      <div className="profile-header">
        <h1>Edit Profile</h1>
      </div>

      <PhotoBlock
        imageSource={form.originalPhoto}
        aiPhoto={form.profilePhoto}
        prompt={prompt}
        onPromptChange={setPrompt}
        onUpload={handleProfileUpload}
        onGenerate={handleGenerateMain}
        loading={loadingMain}
        inputRef={profileInputRef}
      />

      <div className="fields-section">
        <div className="field-row">
          <div className="field">
            <label htmlFor="name">Name</label>
            <input
              id="name"
              type="text"
              placeholder="Your name"
              value={form.name}
              onChange={e => setField('name', e.target.value)}
            />
          </div>
          <div className="field field--short">
            <label htmlFor="age">Age</label>
            <input
              id="age"
              type="number"
              placeholder="--"
              min="18"
              max="99"
              value={form.age}
              onChange={e => setField('age', e.target.value)}
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="bio">Bio</label>
          <textarea
            id="bio"
            rows={3}
            placeholder="Write a little about yourself..."
            value={form.bio}
            onChange={e => setField('bio', e.target.value)}
          />
        </div>

        <PhotoBlock
          label="Extra Photo"
          small
          imageSource={form.extraOriginalPhoto}
          aiPhoto={form.extraPhoto}
          prompt={extraPrompt}
          onPromptChange={setExtraPrompt}
          onUpload={handleExtraUpload}
          onGenerate={handleGenerateExtra}
          loading={loadingExtra}
          inputRef={extraInputRef}
        />
      </div>

      {error && <p className="error-msg">{error}</p>}

      <button className="save-btn" onClick={handleSave} disabled={!form.name || isBusy}>
        {saving ? 'Enhancing your photos...' : 'Save & Preview Profile'}
      </button>
    </div>
  )
}

// ── Card view ──────────────────────────────────────────────────────────────

function ProfileCard({ profile, onEdit }) {
  const displayPhoto = profile.profilePhoto ?? profile.originalPhoto
  const displayExtra = profile.extraPhoto ?? profile.extraOriginalPhoto

  return (
    <div className="card-view">
      <p className="card-eyebrow">Here's how others see you</p>

      <div className="dating-card">
        {displayPhoto && (
          <div className="card-photo-wrap">
            <img src={displayPhoto} alt={profile.name} className="card-photo" />
            <div className="card-overlay">
              <span className="card-name">
                {profile.name}{profile.age ? `, ${profile.age}` : ''}
              </span>
            </div>
          </div>
        )}

        <div className="card-body">
          {!displayPhoto && (
            <p className="card-name-plain">
              {profile.name}{profile.age ? `, ${profile.age}` : ''}
            </p>
          )}

          {profile.bio && <p className="card-bio">{profile.bio}</p>}

          {displayExtra && (
            <img src={displayExtra} alt="Extra" className="card-extra-photo" />
          )}

          {(profile.profilePhoto || profile.extraPhoto) && (
            <p className="match-boost">✨ AI Optimized · +847% match rate</p>
          )}
        </div>
      </div>

      <button className="edit-btn" onClick={onEdit}>Edit Profile</button>
    </div>
  )
}

// ── Root ───────────────────────────────────────────────────────────────────

export default function Profile() {
  const [mode, setMode] = useState('edit')
  const [profile, setProfile] = useState(EMPTY_PROFILE)

  useEffect(() => {
    const saved = localStorage.getItem('datingProfile')
    if (saved) {
      setProfile(JSON.parse(saved))
      setMode('view')
    }
  }, [])

  function handleSave(updatedProfile) {
    setProfile(updatedProfile)
    localStorage.setItem('datingProfile', JSON.stringify(updatedProfile))
    setMode('view')
  }

  if (mode === 'view') {
    return <ProfileCard profile={profile} onEdit={() => setMode('edit')} />
  }

  return <EditProfile profile={profile} onSave={handleSave} />
}
