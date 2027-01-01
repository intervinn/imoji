import { useState, type ChangeEvent } from "react"
import { useProperties, usePropertiesDispatch } from "../lib/state"
import { defaultPalette } from "../lib/color"

export default function Properties() {
    const properties = useProperties()
    const dispatch = usePropertiesDispatch()

    const [scaleRaw, setScaleRaw] = useState("")

    function loadPalette(e: ChangeEvent<HTMLInputElement>) {
        if (!e.target.files) return
        const file = e.target.files[0]
        const reader = new FileReader()
        reader.onload = (e) => {
            try {
                if (!e.target?.result || !dispatch) return
                const data = JSON.parse(e.target.result.toString())
                dispatch({
                    key: "palette",
                    value: data
                })
            } catch (err) {
                alert(`invalid json: ${err}`)
            }
        }
        reader.readAsText(file)
    }

    function resetPalette() {
        if (!dispatch) return
        dispatch({
            key: "palette",
            value: defaultPalette
        })
    }

    function downloadPalette() {
        const blob = new Blob([JSON.stringify(defaultPalette, null, 2)], {type: "application/json"})
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a');
        a.href = url;
        a.download = 'imoji_default.json'; 
        document.body.appendChild(a); 
        a.click();

        document.body.removeChild(a); 
        URL.revokeObjectURL(url);
    }

    return (
        <div className="flex flex-col p-5 bg-bg">
            <input type="range" min={0.1} max={2} step={0.1}
                value={properties?.scale}
                onChange={(e) => {
                    if (!dispatch) return
                    dispatch({
                        key: "scale",
                        value: Number(e.target.value)
                    })
                }}
            />
            <div className="grid grid-cols-[2fr_1fr]">
                <input
                    className="bg-bg2 px-2 py-1"
                    type="text"
                    value={scaleRaw}
                    onChange={(e) => {
                        setScaleRaw(e.target.value)
                    }}
                />

                <button 
                className="bg-primary px-2 py-1 rounded-2xl hover:bg-accent mx-2"
                onClick={() => {
                    if (!dispatch) return
                    const f = parseFloat(scaleRaw)
                    if (Number.isNaN(f)) return
                    dispatch({
                        key: "scale",
                        value: f
                    })
                }}>
                    set
                </button>
            </div>
            <span>scale: {properties?.scale}</span>

            <input type="range" min={0} max={500} step={10}
                value={properties?.brightness}
                onChange={(e) => {
                    if (!dispatch) return
                    dispatch({
                        key: "brightness",
                        value: Number(e.target.value)
                    })
                }}
            />
            <span>brightness: {properties?.brightness}</span>

            <input type="range" min={0} max={500} step={10}
                value={properties?.contrast}
                onChange={(e) => {
                    if (!dispatch) return
                    dispatch({
                        key: "contrast",
                        value: Number(e.target.value)
                    })
                }}
            />
            <span>contrast: {properties?.contrast}</span>
            
            <span className="mt-3 text-xl font-bold">custom palette</span>
            <div className="w-full flex flex-row">
                <input 
                className="p-2 bg-primary rounded-2xl hover:bg-accent w-24" 
                type="file" 
                accept=".json,application/json"
                onChange={(e) => {
                    loadPalette(e)
                }}/>
                <button onClick={() => resetPalette()} className="px-2 py-1 mx-2 bg-secondary hover:bg-accent rounded-2xl">set default</button>
                <button onClick={() => downloadPalette()} className="px-2 py-1 mx-2 bg-secondary hover:bg-accent rounded-2xl">download default</button>
            </div>
        </div>
    )
}