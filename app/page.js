import Image from "next/image";
import styles from "./page.module.css";
import Greeting from "../components/Greeting"

export default function Home() {
  return (
    <div className='mx-3'>
      <h1>Home</h1>
      <p>Welcome to the Campus AV & Equipment Loans application!</p>
      <Greeting />
    </div>
  );
}
