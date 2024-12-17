export interface ImageUploaderProps {
  onUpload: (image: File | Blob) => void;
  imagensUris?: string[];
}
