import { useEffect, useRef, useState, type ChangeEvent } from "react"
import { useProperties, usePropertiesDispatch } from "./lib/state"
import Properties from "./components/Properties"
import { img2emoji } from "./lib/image"

export default function App() {
  const properties = useProperties()
  const dispatch = usePropertiesDispatch();
  
  const [file, setFile] = useState<File | null>(null)
  const [img, setImg] = useState<HTMLImageElement | null>(null)

  const [output, setOutput] = useState("")

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rightRef = useRef<HTMLDivElement>(null)

  function onFileChange(e: ChangeEvent<HTMLInputElement>) {
    if (!e.target.files) return
    const file = e.target.files[0]
    if (!file || !file.type.match("image.*")) return

    setFile(file)
  }

  function computeFontSize(w: number, h: number) {
    const container = rightRef.current
    if (!container) return 14

    const aw = container.clientWidth - 48
    const ah = container.clientHeight - 48

    const maxFontW = aw / (w * 1.25)
    const maxFontH = ah / h

    const ideal = Math.min(maxFontW, maxFontH)
    return Number(Math.max(0.1, Math.min(ideal, 32)).toFixed(2))
  }

  function adjustFontSize() {
    const canvas = canvasRef.current
    if (!canvas) return
    if (!dispatch) return

    dispatch({
      key: "font",
      value: Number(computeFontSize(canvas.width, canvas.height))
    })
  }

  useEffect(() => {
    if (!file) return
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => setImg(image)
    image.src = url

    return () => URL.revokeObjectURL(url)
  }, [file])

  useEffect(() => {
    if (!img) return

    const canvas = canvasRef.current
    if (!canvas || !properties) return 
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    
    canvas.width = img.width * properties.scale
    canvas.height = img.height * properties.scale

    ctx.filter = `brightness(${properties.brightness}%) contrast(${properties.contrast}%)`
    ctx.imageSmoothingEnabled = false

    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
    const data = imageData.data

    const out = img2emoji(data, properties.palette, canvas.width)
    adjustFontSize()
    setOutput(out)
  }, [img, properties?.scale, properties?.palette, properties?.brightness, properties?.contrast, dispatch])

  return (
      <div className="grid grid-rows-2 md:grid-rows-1 md:grid-cols-[1fr_2fr] gap-3 min-h-screen max-w-screen bg-bg text-text font-nunito">
        <div className="bg-bg2 flex items-center justify-center flex-col">
          <input className="p-2 bg-primary rounded-2xl hover:bg-secondary" type="file" onChange={onFileChange}/>
          <canvas className="bg-bg p-5 rounded-2xl my-2 w-48 h-48 object-contain [image-rendering:pixelated]" width={64} height={64} ref={canvasRef}></canvas>
          <ul className="list-disc my-2 bg-bg2 p-5 rounded-2xl">
            <li>
              This page will try to recognize the pixels and convert them to emojis
            </li>
            <li>
              The default pallete consists of ⬛⬜🟫❤️💙🧡💛💚💜, but you can load your own pallete
            </li>
            <li>
              Recommended for pixel arts
            </li>
            <li>
              This project is <a className="text-accent hover:underline" href="https://github.com/intervinn/imoji">open source</a>
            </li>
          </ul>

          <Properties/>
          <div className="flex flex-col p-5">
            <button 
            className="px-2 py-1 rounded-2xl bg-primary hover:bg-accent"
            onClick={() => {
              navigator.clipboard.writeText(output)
            }}
            >
              copy to clipboard
            </button>
          </div>
        </div>

        <div className="flex items-center justify-center flex-col min-w-0 min-h-0 overflow-hidden" ref={rightRef}>
          <code className={`whitespace-pre-wrap bg-bg2 rounded-2xl p-2`} style={{
            fontSize: `${properties?.font}px`
          }}>
            {output}
          </code>
        </div>
      </div>
  )
}
