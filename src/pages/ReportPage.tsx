import { Link } from "react-router-dom";
import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import type { IssueCategory, IssueReporterType, ReportIssueRequest, IssueCreated } from "../api/types/issue";
import { issueService } from "../api/services/issueService";
import { roomService } from "../api/services/roomService";

export default function ReportPage() {

    // Default value of "" needed for submit typecheck to not get mad, even though a string is guaranteed
    const { token = "" } = useParams<{token: string}>();
    const [roomCode, setRoomCode] = useState<string>("");

    const [result, setResult] = useState<React.ReactNode>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);
    const [preview, setPreview] = useState<string | null>(null);
    
    

    const [values, setValues] = useState({
        token: token ?? "",
        category: "" as IssueCategory | "",
        subject: "",
        description: "",
        reporterType: "" as IssueReporterType | "",
        reporterEmail: "",
        file: null as File | null,
    });

    function _set(field: string, value: string | File | null) {
        setValues({
            ...values,
            [field]: value,
        });
    }

    // On token change, get room code
    useEffect(() => {
        if (!token) return;

        const fetchRoom = async () => {
            try {
                const room = await roomService.getRoom(token);
                setRoomCode(room.code);
            } catch (err) {
                console.error("Failed to fetch room:", err);
            }
        };

        fetchRoom();
    }, [token]);

    // Photo preview on file change, and cleanup
    useEffect(() => {
        if (!values.file) { 
            setPreview(null);
            return;
        }

        const url = URL.createObjectURL(values.file);
        setPreview(url);

        return () => URL.revokeObjectURL(url);
    }, [values.file]);

    async function submit(e: React.SubmitEvent) {
        e.preventDefault();

        if (
            !values.category ||
            !values.subject.trim() ||
            !values.description.trim() ||
            !values.reporterType
        ) {
            setError(true);
            setResult("Fill in all required fields");
            return;
        }

        setLoading(true);
        setError(false);
        setResult("");

        try {
            const body: ReportIssueRequest = {
                category: values.category,
                subject: values.subject,
                description: values.description,
                reporter_type: values.reporterType,
                reporter_email: values.reporterEmail.trim() || null,
            };

            const response: IssueCreated = await issueService.reportIssue(token, body);

            if (values.file) {
                await issueService.uploadPhoto(response.tracking_token, {
                    file: values.file,
                });
            }

            setResult(
                <>
                    Report successfully submitted!{" "}
                    <Link to={`/track/${response.tracking_token}`} className="text-blue-600 underline hover:text-blue-800">
                        Track issue
                    </Link>
                </>
            );

            setValues({
                token: token,
                category: "",
                subject: "",
                description: "",
                reporterType: "",
                reporterEmail: "",
                file: null,
            });
        } catch (err) {
            setError(true);
            setResult(err instanceof Error ? err.message : String(err));
        } finally {
            setLoading(false);
        }
    }

    const inputClass = "mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm";
    const labelClass = "block text-sm font-medium text-gray-700";

    return (
        <div className="min-h-screen bg-white p-2 sm:p-6">
            <div className="mx-auto max-w-2xl border border-gray-500">
                <header className="border-b border-gray-500 py-3 text-center">
                    <div className="text-2xl text-gray-600">
                        LOGO
                    </div>
                </header>
                <form
                    onSubmit={submit}
                    className="px-5 py-4 sm:px-10 sm:py-6"
                >
                    <h1 className = "text-center text-lg font-bold mb-5">
                        Report an issue
                    </h1>

                    {/* Category + room */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-4">

                        <label>
                            <span className={labelClass}>
                                Category *
                            </span>

                            <select
                                className={inputClass}
                                value={values.category}
                                onChange={(e) =>
                                _set("category", e.target.value)
                                }
                            >
                                <option value="" disabled>Select category</option>
                                <option value="missing_equipment">Missing equipment</option>
                                <option value="broken_equipment">Broken equipment</option>
                                <option value="it_av">IT / AV</option>
                                <option value="cleaning">Cleaning</option>
                                <option value="other">Other</option>
                            </select>
                        </label>

                        <div>
                            <span className={labelClass}>
                                Room *
                            </span>
                            <div className={`${inputClass} bg-gray-100 text-gray-500`}>
                                {roomCode}
                            </div>
                        </div>
                        

                    </div>

                    {/* Subject */}
                    <label className="block mb-4">
                            <span className={labelClass}>
                            Subject *
                            </span>

                            <input 
                                className={inputClass}
                                value={values.subject}
                                onChange={(e) =>
                                    _set("subject", e.target.value)
                                }
                                placeholder="Subject"
                                required 
                            />
                    </label>

                    {/* Description + Photo */}
                    {/* TODO: Fix photo preview looking terrible on mobile*/}
                    <div className="mb-4">
                        <span className={labelClass}>
                        Description *
                        </span>

                        <div className="flex flex-col sm:flex-row gap-3">

                            <textarea
                                className={`${inputClass} min-h-28 sm:min-h-32 resize-none`}
                                value={values.description}
                                onChange={(e) =>
                                _set("description", e.target.value)
                                }
                                placeholder="Describe the issue..."
                                required
                            />

                            <label className="
                                flex items-center justify-center
                                w-36 h-36 shrink-0
                                sm:w-28 sm:h-32
                                mx-auto
                                border border-gray-500
                                bg-gray-200 rounded-md
                                cursor-pointer overflow-hidden
                                ">
                                {preview ? (
                                    <img
                                    src={preview}
                                    alt="Selected photo"
                                    className="w-full h-full object-contain"
                                    />
                                ) : (
                                    <div className="text-center text-gray-500">
                                    <p className="text-xs">Add photo</p>
                                    </div>
                                )}

                                <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) =>
                                    _set("file", e.target.files?.[0] ?? null)
                                    }
                                />
                            </label>
                        </div>
                    </div>

                    {/* Reporter type */}
                    <label className="block mb-4">
                        <span className={labelClass}>
                            Reporter type
                        </span>
                        <select
                            className={inputClass}
                            value={values.reporterType}
                            onChange={(e) =>
                                _set("reporterType", e.target.value)
                            }
                        >
                            <option value="" disabled>Select reporter type</option>
                            <option value="student">Student</option>
                            <option value="teacher">Teacher</option>
                            <option value="other">Other</option>
                        </select>
                    </label>

                    {/* Email */}
                    <label className="block mb-5">
                        <span className={labelClass}>
                            Email
                        </span>

                        <input
                            type="email"
                            className={inputClass}
                            value={values.reporterEmail}
                            onChange={(e) =>
                                _set("reporterEmail", e.target.value)
                            }
                            placeholder="Email"
                        />
                    </label>

                    <button
                        type="submit"
                        disabled={loading}
                        className="block mx-auto w-32 rounded bg-gray-700 hover:bg-gray-800 text-white text-xs py-2 disabled:opacity-50 cursor-pointer"
                    >
                        {loading ? "Submitting..." : "Submit"}
                    </button>

                    {result && (
                        <p className={`mt-4 text-center text-sm ${
                            error ? "text-red-600" : "text-green-700"
                        }`}> {result} </p>
                    )}
                </form>
            </div>
        </div>
    );
}