import { CourseBuilder } from "@/components/course/CourseBuilder";

export default function InstructorBuilder() {
  return (
    <CourseBuilder
      backHref="/instructor/courses"
      backLabel="Kursus Saya"
      treeWidth={270}
      settingsWidth={290}
      showInstructorNote
      onlyMine
    />
  );
}
