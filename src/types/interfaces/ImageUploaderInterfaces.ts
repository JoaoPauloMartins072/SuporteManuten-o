export interface ImageUploaderProps {
  onUpload: (imageUri: string) => void;
  onDelete: (imageUri: string) => void;
  imagensUris?: string[];
}
