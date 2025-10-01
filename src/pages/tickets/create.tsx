import React, { useState, useCallback } from 'react';
import { useRouter } from 'next/router';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import { DropzoneOptions, useDropzone } from 'react-dropzone';

import { Layout } from '@/components/ui/Layout';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Select } from '@/components/ui/Select';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { FileUpload } from '@/components/ui/FileUpload';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

import { TicketService } from '@/lib/services/ticket.service';
import { FileService } from '@/lib/services/file.service';
import { AuthService } from '@/lib/services/auth.service';
import { TicketPriority, MediaCategory } from '@/types/ticket';

import type { CreateTicketRequest } from '@/types/ticket';

const CreateTicketPage: React.FC = () => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    watch,
    reset,
  } = useForm<CreateTicketRequest>();

  const watchedPriority = watch('priority');

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setUploadedFiles(prev => [...prev, ...acceptedFiles]);
  }, []);

  const removeFile = useCallback((index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  }, []);

  const onSubmit = async (data: CreateTicketRequest) => {
    if (uploadedFiles.length === 0) {
      toast.error('Please add at least one image, video, or file');
      return;
    }

    setIsLoading(true);
    try {
      // Validate user authentication
      const user = await AuthService.getCurrentUser();
      if (!user) {
        router.push('/login');
        return;
      }

      // Create ticket first
      const ticketResponse = await TicketService.createTicket(data);

      if (!ticketResponse.success) {
        throw new Error(ticketResponse.message || 'Failed to create ticket');
      }

      const ticketId = ticketResponse.data.id;

      // Upload files
      const uploadPromises = uploadedFiles.map(async (file) => {
        let category: MediaCategory;

        if (file.type.startsWith('image/')) {
          category = MediaCategory.ISSUE_PHOTO;
        } else if (file.type.startsWith('video/')) {
          category = MediaCategory.ISSUE_VIDEO;
        } else {
          category = MediaCategory.DOCUMENT;
        }

        try {
          const response = await FileService.uploadFile(file, category, ticketId);
          return { success: true, file, response };
        } catch (error) {
          return { success: false, file, error };
        }
      });

      const uploadResults = await Promise.all(uploadPromises);

      const successfulUploads = uploadResults.filter(r => r.success);
      const failedUploads = uploadResults.filter(r => !r.success);

      if (failedUploads.length > 0) {
        toast.error(
          `Failed to upload ${failedUploads.length} file(s). ${successfulUploads.length} file(s) uploaded successfully.`
        );
      } else {
        toast.success('Ticket created successfully!');
      }

      // Reset form and redirect
      reset();
      setUploadedFiles([]);
      router.push('/tickets');

    } catch (error) {
      console.error('Error creating ticket:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to create ticket');
    } finally {
      setIsLoading(false);
    }
  };

  const priorityOptions = [
    { value: TicketPriority.LOW, label: 'Low' },
    { value: TicketPriority.MEDIUM, label: 'Medium' },
    { value: TicketPriority.HIGH, label: 'High' },
    { value: TicketPriority.URGENT, label: 'Urgent' },
  ];

  const getPriorityColor = (priority: TicketPriority) => {
    switch (priority) {
      case TicketPriority.LOW:
        return 'text-blue-600 bg-blue-100 border-blue-300';
      case TicketPriority.MEDIUM:
        return 'text-yellow-600 bg-yellow-100 border-yellow-300';
      case TicketPriority.HIGH:
        return 'text-orange-600 bg-orange-100 border-orange-300';
      case TicketPriority.URGENT:
        return 'text-red-600 bg-red-100 border-red-300';
    }
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Create New Ticket</h1>
          <p className="text-gray-600 mt-2">
            Report a maintenance issue or request service
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Basic Information Section */}
          <Card>
            <CardHeader>
              <h2 className="text-xl font-semibold text-gray-900">Ticket Information</h2>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Title *"
                  {...register('title', {
                    required: 'Title is required',
                    minLength: {
                      value: 5,
                      message: 'Title must be at least 5 characters',
                    },
                  })}
                  error={errors.title?.message}
                  placeholder="Brief description of the issue"
                />

                <Select
                  label="Priority *"
                  options={priorityOptions}
                  value={watchedPriority}
                  onChange={(value) => {
                    // Handle priority change
                  }}
                  {...register('priority', {
                    required: 'Priority is required',
                  })}
                  error={errors.priority?.message}
                />
              </div>

              <Textarea
                label="Description *"
                {...register('description', {
                  required: 'Description is required',
                  minLength: {
                    value: 10,
                    message: 'Description must be at least 10 characters',
                  },
                })}
                error={errors.description?.message}
                placeholder="Detailed description of the issue, including any relevant details"
                rows={4}
              />

              <Input
                label="Category"
                {...register('category')}
                placeholder="e.g., Plumbing, Electrical, HVAC, etc."
              />
            </CardContent>
          </Card>

          {/* Location Information Section */}
          <Card>
            <CardHeader>
              <h2 className="text-xl font-semibold text-gray-900">Location Information</h2>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Property ID *"
                  {...register('location.propertyId', {
                    required: 'Property ID is required',
                  })}
                  error={errors.location?.propertyId?.message}
                />

                <Input
                  label="Property Name *"
                  {...register('location.propertyName', {
                    required: 'Property name is required',
                  })}
                  error={errors.location?.propertyName?.message}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Input
                  label="Unit Number"
                  {...register('location.unitNumber')}
                  placeholder="e.g., A101, 205, etc."
                />

                <Input
                  label="Floor"
                  {...register('location.floor')}
                  placeholder="e.g., 1, 2, Ground, etc."
                />

                <Input
                  label="Area"
                  {...register('location.area')}
                  placeholder="e.g., Kitchen, Bathroom, etc."
                />
              </div>
            </CardContent>
          </Card>

          {/* File Upload Section */}
          <Card>
            <CardHeader>
              <h2 className="text-xl font-semibold text-gray-900">Attachments</h2>
              <p className="text-sm text-gray-600">
                Add photos or documents to help describe the issue (Max 10MB per file)
              </p>
            </CardHeader>
            <CardContent>
              <FileUpload
                files={uploadedFiles}
                onDrop={onDrop}
                onRemove={removeFile}
                maxFiles={10}
                maxSize={10 * 1024 * 1024} // 10MB
                accept={{
                  'image/*': ['.jpeg', '.jpg', '.png'],
                  'video/*': ['.mp4', '.mov'],
                  'application/pdf': ['.pdf'],
                }}
              />
            </CardContent>
          </Card>

          {/* Submit Button */}
          <div className="flex justify-end space-x-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading || uploadedFiles.length === 0}
              className="min-w-[120px]"
            >
              {isLoading ? (
                <div className="flex items-center space-x-2">
                  <LoadingSpinner size="sm" />
                  <span>Creating...</span>
                </div>
              ) : (
                'Create Ticket'
              )}
            </Button>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default CreateTicketPage;