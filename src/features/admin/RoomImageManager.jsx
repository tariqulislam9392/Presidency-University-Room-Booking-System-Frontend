import { useEffect, useRef, useState } from 'react'
import {
  ImageOff,
  LoaderCircle,
  RotateCw,
  Trash2,
  Upload,
} from 'lucide-react'
import {
  deleteRoomGalleryImage,
  getRoomGallery,
  uploadRoomCoverImage,
  uploadRoomGalleryImage,
} from '../rooms/roomService.js'

const allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp']
const maxImageSize = 5 * 1024 * 1024

function getErrorMessage(error, fallback) {
  const detail = error.response?.data?.detail

  if (typeof detail === 'string') {
    return detail
  }

  if (Array.isArray(detail)) {
    const messages = detail.map((item) => item.msg).filter(Boolean)
    if (messages.length > 0) {
      return messages.join(' ')
    }
  }

  return error.message || fallback
}

function validateImage(file) {
  if (!allowedImageTypes.includes(file.type)) {
    return 'Choose a JPEG, PNG, or WebP image.'
  }

  if (file.size === 0) {
    return 'The selected image is empty.'
  }

  if (file.size > maxImageSize) {
    return 'Image size cannot exceed 5 MB.'
  }

  return ''
}

function RoomImageManager({ room, onRoomRefresh }) {
  const coverInputRef = useRef(null)
  const galleryInputRef = useRef(null)
  const coverUploadInFlight = useRef(false)
  const galleryUploadInFlight = useRef(false)
  const deleteInFlight = useRef(false)
  const [gallery, setGallery] = useState([])
  const [isLoadingGallery, setIsLoadingGallery] = useState(true)
  const [galleryError, setGalleryError] = useState('')
  const [galleryReloadKey, setGalleryReloadKey] = useState(0)
  const [coverFile, setCoverFile] = useState(null)
  const [galleryFile, setGalleryFile] = useState(null)
  const [isUploadingCover, setIsUploadingCover] = useState(false)
  const [isUploadingGallery, setIsUploadingGallery] = useState(false)
  const [deletingImageId, setDeletingImageId] = useState(null)
  const [coverMessage, setCoverMessage] = useState('')
  const [coverError, setCoverError] = useState('')
  const [galleryMessage, setGalleryMessage] = useState('')
  const [galleryMutationError, setGalleryMutationError] = useState('')

  useEffect(() => {
    let isCurrent = true

    async function loadGallery() {
      setIsLoadingGallery(true)
      setGalleryError('')

      try {
        const result = await getRoomGallery(room.id)
        if (!result || !Array.isArray(result.images)) {
          throw new Error('The gallery response did not contain an image list.')
        }
        if (
          result.images.some(
            (image) =>
              !image ||
              !Number.isInteger(image.id) ||
              typeof image.image_url !== 'string',
          )
        ) {
          throw new Error('The gallery response contained an invalid image.')
        }
        if (isCurrent) {
          setGallery(result.images)
        }
      } catch (error) {
        if (isCurrent) {
          setGalleryError(
            getErrorMessage(error, 'The room gallery could not be loaded.'),
          )
        }
      } finally {
        if (isCurrent) {
          setIsLoadingGallery(false)
        }
      }
    }

    loadGallery()

    return () => {
      isCurrent = false
    }
  }, [galleryReloadKey, room.id])

  function chooseFile(event, imageType) {
    const file = event.target.files?.[0]
    if (!file) {
      return
    }

    const validationMessage = validateImage(file)
    if (imageType === 'cover') {
      setCoverError(validationMessage)
      setCoverMessage('')
      setCoverFile(validationMessage ? null : file)
    } else {
      setGalleryMutationError(validationMessage)
      setGalleryMessage('')
      setGalleryFile(validationMessage ? null : file)
    }

    if (validationMessage) {
      event.target.value = ''
    }
  }

  async function handleCoverUpload() {
    if (!coverFile || coverUploadInFlight.current) {
      return
    }

    coverUploadInFlight.current = true
    setIsUploadingCover(true)
    setCoverError('')
    setCoverMessage('')

    try {
      await uploadRoomCoverImage(room.id, coverFile)
      setCoverFile(null)
      if (coverInputRef.current) {
        coverInputRef.current.value = ''
      }
      await onRoomRefresh()
      setCoverMessage('Cover image updated.')
    } catch (error) {
      setCoverError(
        getErrorMessage(error, 'The cover image could not be uploaded.'),
      )
    } finally {
      coverUploadInFlight.current = false
      setIsUploadingCover(false)
    }
  }

  async function handleGalleryUpload() {
    if (!galleryFile || galleryUploadInFlight.current) {
      return
    }

    galleryUploadInFlight.current = true
    setIsUploadingGallery(true)
    setGalleryMutationError('')
    setGalleryMessage('')

    try {
      await uploadRoomGalleryImage(room.id, galleryFile)
      setGalleryFile(null)
      if (galleryInputRef.current) {
        galleryInputRef.current.value = ''
      }
      setGalleryMessage('Gallery image uploaded.')
      setGalleryReloadKey((key) => key + 1)
    } catch (error) {
      setGalleryMutationError(
        getErrorMessage(error, 'The gallery image could not be uploaded.'),
      )
    } finally {
      galleryUploadInFlight.current = false
      setIsUploadingGallery(false)
    }
  }

  async function handleDeleteImage(image) {
    if (deleteInFlight.current) {
      return
    }

    const confirmed = window.confirm(
      `Delete gallery image #${image.id}? This cannot be undone.`,
    )
    if (!confirmed) {
      return
    }

    deleteInFlight.current = true
    setDeletingImageId(image.id)
    setGalleryMutationError('')
    setGalleryMessage('')

    try {
      await deleteRoomGalleryImage(room.id, image.id)
      setGalleryMessage(`Gallery image #${image.id} deleted.`)
      setGalleryReloadKey((key) => key + 1)
    } catch (error) {
      setGalleryMutationError(
        getErrorMessage(error, 'The gallery image could not be deleted.'),
      )
    } finally {
      deleteInFlight.current = false
      setDeletingImageId(null)
    }
  }

  return (
    <section className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
      <div>
        <h3 className="text-sm font-semibold text-slate-900">
          Room images
        </h3>
        <p className="mt-1 text-xs leading-5 text-slate-500">
          JPEG, PNG, or WebP files up to 5 MB.
        </p>
      </div>

      <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Cover image
          </h4>
          <div className="mt-2 flex aspect-[16/9] items-center justify-center overflow-hidden rounded-xl bg-slate-200">
            {room.cover_image_url ? (
              <img
                src={room.cover_image_url}
                alt={`${room.name} cover`}
                className="h-full w-full object-cover"
              />
            ) : (
              <ImageOff size={25} className="text-slate-400" />
            )}
          </div>
          <input
            ref={coverInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => chooseFile(event, 'cover')}
            className="sr-only"
            aria-label={`Choose cover image for ${room.name}`}
          />
          {coverFile && (
            <p className="mt-2 truncate text-xs text-slate-600">
              Selected: {coverFile.name}
            </p>
          )}
          {coverError && (
            <p role="alert" className="mt-2 text-xs leading-5 text-red-700">
              {coverError}
            </p>
          )}
          {coverMessage && (
            <p role="status" className="mt-2 text-xs text-emerald-700">
              {coverMessage}
            </p>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => coverInputRef.current?.click()}
              disabled={isUploadingCover}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Upload size={14} />
              Choose cover
            </button>
            <button
              type="button"
              onClick={handleCoverUpload}
              disabled={!coverFile || isUploadingCover}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-800 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isUploadingCover ? (
                <>
                  <LoaderCircle size={14} className="animate-spin" />
                  Uploading...
                </>
              ) : (
                'Upload / replace'
              )}
            </button>
          </div>
        </div>

        <div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Gallery
            </h4>
            <div className="flex flex-wrap gap-2">
              <input
                ref={galleryInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => chooseFile(event, 'gallery')}
                className="sr-only"
                aria-label={`Choose gallery image for ${room.name}`}
              />
              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                disabled={isUploadingGallery}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Upload size={14} />
                Choose image
              </button>
              <button
                type="button"
                onClick={handleGalleryUpload}
                disabled={!galleryFile || isUploadingGallery}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-800 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isUploadingGallery ? (
                  <>
                    <LoaderCircle size={14} className="animate-spin" />
                    Uploading...
                  </>
                ) : (
                  'Upload'
                )}
              </button>
            </div>
          </div>

          {galleryFile && (
            <p className="mt-2 truncate text-xs text-slate-600">
              Selected: {galleryFile.name}
            </p>
          )}
          {galleryMessage && (
            <p role="status" className="mt-2 text-xs text-emerald-700">
              {galleryMessage}
            </p>
          )}
          {galleryMutationError && (
            <p role="alert" className="mt-2 text-xs leading-5 text-red-700">
              {galleryMutationError}
            </p>
          )}

          {isLoadingGallery ? (
            <div
              aria-live="polite"
              className="mt-4 flex min-h-28 items-center justify-center rounded-xl bg-white text-xs text-slate-500"
            >
              <span className="inline-flex items-center gap-2">
                <LoaderCircle
                  size={15}
                  className="animate-spin text-blue-700"
                />
                Loading gallery...
              </span>
            </div>
          ) : galleryError ? (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-white p-4"
            >
              <p className="text-xs leading-5 text-red-700">{galleryError}</p>
              <button
                type="button"
                onClick={() => setGalleryReloadKey((key) => key + 1)}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-800"
              >
                <RotateCw size={13} />
                Retry gallery
              </button>
            </div>
          ) : gallery.length > 0 ? (
            <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {gallery.map((image) => (
                <li
                  key={image.id}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                >
                  <img
                    src={image.image_url}
                    alt={`${room.name} gallery image ${image.id}`}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <div className="flex items-center justify-between gap-2 p-2">
                    <span className="truncate text-[11px] text-slate-500">
                      Image #{image.id}
                    </span>
                    <button
                      type="button"
                      aria-label={`Delete gallery image ${image.id}`}
                      onClick={() => handleDeleteImage(image)}
                      disabled={deletingImageId !== null}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {deletingImageId === image.id ? (
                        <LoaderCircle size={15} className="animate-spin" />
                      ) : (
                        <Trash2 size={15} />
                      )}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 rounded-xl bg-white px-4 py-6 text-center text-xs text-slate-500">
              No gallery images have been added.
            </p>
          )}
        </div>
      </div>
    </section>
  )
}

export default RoomImageManager
