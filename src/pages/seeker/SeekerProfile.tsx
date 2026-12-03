import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import {
  BriefcaseBusiness,
  Camera,
  Fingerprint,
  LogOut,
  Mail,
  Phone,
  Save,
  UserRound,
} from "lucide-react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/Authcontext";
import {
  getMySeekerProfile,
  updateMySeekerProfile,
  type SeekerProfileData,
} from "../../service/seekerProfileService";

export default function SeekerProfile() {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<SeekerProfileData | null>(null);
  const [fullname, setFullname] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let isCurrent = true;

    void getMySeekerProfile()
      .then((loadedProfile) => {
        if (!isCurrent) return;
        setProfile(loadedProfile);
        setFullname(loadedProfile.fullname);
        setEmail(loadedProfile.email);
        setPhone(loadedProfile.phone ?? "");
      })
      .catch(() => {
        if (isCurrent)
          setError("Could not load your profile. Please try again.");
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedImage) {
      setImagePreview(null);
      return;
    }

    const objectUrl = URL.createObjectURL(selectedImage);
    setImagePreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedImage]);

  if (!user || user.role !== "jobseeker") {
    return <Navigate to="/login" replace />;
  }

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const image = event.target.files?.[0] ?? null;
    setSelectedImage(image);
    setError(null);
    setMessage(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    setError(null);
    setMessage(null);

    try {
      const updatedProfile = await updateMySeekerProfile(
        { fullname: fullname.trim(), email: email.trim(), phone: phone.trim() },
        selectedImage,
      );
      setProfile(updatedProfile);
      setFullname(updatedProfile.fullname);
      setEmail(updatedProfile.email);
      setPhone(updatedProfile.phone ?? "");
      setSelectedImage(null);
      updateUser({
        name: updatedProfile.fullname,
        email: updatedProfile.email,
        phone: updatedProfile.phone,
        profile_image_url: updatedProfile.profile_image_url,
      });
      setMessage("Profile updated successfully.");
    } catch {
      setError(
        "Could not update your profile. Check your details and image, then try again.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const profileImageUrl =
    imagePreview ?? profile?.profile_image_url ?? user.profile_image_url;

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600">
            <UserRound className="h-4 w-4" aria-hidden="true" />
            Job Seeker
          </p>
          <h1 className="mt-1 text-3xl font-bold text-slate-900">My Profile</h1>
          <p className="mt-2 text-slate-600">
            Edit your account information and profile photo.
          </p>
        </div>
        {/* <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 sm:self-auto"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button> */}
      </header>

      <section
        aria-label="Edit profile"
        className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      >
        {isLoading ? (
          <p className="py-10 text-center text-slate-500">
            Loading your profile…
          </p>
        ) : (
          <form
            onSubmit={(event) => void handleSubmit(event)}
            className="space-y-6"
          >
            <div className="flex flex-col items-center gap-4 sm:flex-row">
              {profileImageUrl ? (
                <img
                  src={profileImageUrl}
                  alt="Profile"
                  className="h-24 w-24 rounded-full border border-slate-200 object-cover"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">
                  <span className="text-3xl font-bold">
                    {fullname.charAt(0).toUpperCase() || <UserRound />}
                  </span>
                </div>
              )}
              <div>
                <label
                  htmlFor="profile-image"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Camera className="h-4 w-4" />
                  Choose profile image
                </label>
                <input
                  id="profile-image"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  className="sr-only"
                />
                <p className="mt-2 text-xs text-slate-500">
                  JPG, PNG, or WebP. Maximum size 2 MB.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">
                  Full name
                </span>
                <span className="relative block">
                  <UserRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    required
                    minLength={2}
                    maxLength={255}
                    value={fullname}
                    onChange={(event) => setFullname(event.target.value)}
                    className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </span>
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">
                  Email
                </span>
                <span className="relative block">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    required
                    type="email"
                    maxLength={255}
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </span>
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">
                  Phone
                </span>
                <span className="relative block">
                  <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="tel"
                    maxLength={20}
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </span>
              </label>
              <div className="flex items-end gap-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
                <Fingerprint className="h-5 w-5 shrink-0 text-indigo-600" />
                <span>Account ID: {profile?.user_id ?? user.id}</span>
                <BriefcaseBusiness className="ml-auto h-5 w-5 shrink-0 text-indigo-600" />
              </div>
            </div>

            {error && (
              <p role="alert" className="text-sm text-red-600">
                {error}
              </p>
            )}
            {message && (
              <p role="status" className="text-sm text-emerald-700">
                {message}
              </p>
            )}

            <div className="flex justify-end border-t border-slate-100 pt-5">
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {isSaving ? "Saving…" : "Save Profile"}
              </button>
            </div>
          </form>
        )}
      </section>
    </main>
  );
}
