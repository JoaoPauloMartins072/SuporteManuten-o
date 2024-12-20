export interface ImageUploaderProps {
  onUpload: (imageUri: string) => void;
  imagensUris?: string[];
}
